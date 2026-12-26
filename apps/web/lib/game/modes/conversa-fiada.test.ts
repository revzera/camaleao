// Regras do modo em memória, sem banco. O caminho completo (engine + Postgres +
// rotas) está em conversa-fiada-engine.test.ts.
import { describe, it, expect } from 'vitest'
import type { ModeActionContext, ModePlayerLeftContext } from '../types'
import { conversaFiadaMode, type FiadaPrivate, type FiadaState } from './conversa-fiada'
import { MAX_TEXT, polish, sameAsTruth, sameText } from './conversa-fiada-rules'
import { EMPTY_MEMORY } from '../content/draw'
import { fiadaWords } from '../content/library/conversa-fiada'

const IDS = ['a', 'b', 'c', 'd']
const WORD = { id: 'alfarrábio', word: 'alfarrábio', kind: 'substantivo', definition: 'Livro velho e muito usado', near: ['livro velho', 'livro antigo'] }
const LIES: Record<string, string> = { a: 'Tempero do deserto', b: 'Dor na sola do pé', c: 'Ferramenta de barbeiro', d: 'Janela redonda de navio' }
type Snap = Record<string, unknown>

function table(config: Snap = {}, ids = IDS, roomConfig: Snap = {}) {
  const setup = conversaFiadaMode.setup({
    players: ids.map((id, i) => ({ id, isHost: i === 0 })), config, contentSource: 'library', roomConfig, memory: EMPTY_MEMORY,
  })
  if (Array.isArray(setup)) throw new Error('setup sem meta')
  const state = {
    snap: { ...setup.meta, fiadaWord: WORD } as Snap,
    phase: setup.firstPhase as string,
    room: { ...setup.roomConfigPatch } as Snap,
    host: ids[0],
    result: null as Snap | null,
  }
  const ctx = (playerId: string, args: Snap = {}) => ({
    gameId: 'g', playerId, phase: state.phase, args, snap: state.snap,
    db: { game: { findUnique: async () => ({ room: { hostPlayerId: state.host } }) } },
    updateSnap: async (patch: Snap) => { state.snap = { ...state.snap, ...patch } },
    updateRoomConfig: async (patch: Snap) => { state.room = { ...state.room, ...patch } },
    drawMemory: async () => EMPTY_MEMORY,
    updatePhase: async (phase: string) => { state.phase = phase },
    finalizeReveal: async () => {
      const result = conversaFiadaMode.resolveOutcome({ assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: state.snap })
      state.phase = 'reveal'
      state.result = { ...result }
      return result
    },
  }) as unknown as ModeActionContext
  const pub = () => conversaFiadaMode.publicState!({ snap: state.snap, phase: state.phase, hostPlayerId: state.host }).fiada as FiadaState
  const play = (playerId: string, move: string, args: Snap = {}, moment = pub().moment) =>
    conversaFiadaMode.actions!.playFiada(ctx(playerId, { move, moment, ...args })) as Promise<{ phaseChanged: string | null }>
  const mine = (id: string) => conversaFiadaMode.actions!.getMyFiada(ctx(id)) as Promise<FiadaPrivate>
  const write = (id: string, text = LIES[id]) => play(id, 'write', { text })
  const writeAll = async (texts: Record<string, string> = {}) => { for (const id of ids) await write(id, texts[id] ?? LIES[id]) }
  const options = () => state.snap.fiadaOptions as { text: string; truth: boolean; authorIds: string[] }[]
  /** Número da opção verdadeira ('*') ou da que esta pessoa escreveu. */
  const optionOf = (who: string) => options().findIndex((o) => (who === '*' ? o.truth : o.authorIds.includes(who))) + 1
  /** "ab" = a vota na de b; "a*" = a acha a verdadeira. */
  const votes = async (...pairs: string[]) => { for (const [who, whose] of pairs) await play(who, 'vote', { option: optionOf(whose) }) }
  const expire = () => conversaFiadaMode.actions!.skipPendingAnswers(ctx(''))
  const leave = (id: string) => conversaFiadaMode.onPlayerLeft!({ ...ctx(''), departedPlayerId: id } as unknown as ModePlayerLeftContext)
  return { state, pub, play, mine, write, writeAll, options, optionOf, votes, expire, leave }
}

describe('conversa-fiada: escrever', () => {
  it('fecha quando todos escreveram, com a verdadeira no meio', async () => {
    const t = table()
    for (const id of ['a', 'b', 'c']) await t.write(id)
    expect(t.state.phase).toBe('answering')
    expect(t.pub().doneIds).toEqual(['a', 'b', 'c'])
    await t.write('d')
    expect(t.state.phase).toBe('cardVoting')
    expect(t.pub().options!.map((o) => o.text).sort()).toEqual([WORD.definition, ...Object.values(LIES)].sort())
  })

  it('dá pra trocar o texto até fechar, e o toque repetido não faz nada', async () => {
    const t = table()
    await t.write('a', 'Peixe pequeno')
    await t.write('a', 'Peixe pequeno')
    await t.write('a', 'Peixe enorme')
    expect(t.state.snap.fiadaTexts).toEqual({ a: 'Peixe enorme' })
    for (const id of ['b', 'c', 'd']) await t.write(id)
    expect(await t.write('d')).toEqual({ phaseChanged: null })
    await expect(t.write('d', 'Outra coisa')).rejects.toThrow('acabou')
  })

  it('limpa o texto e recusa o vazio, o sem palavra e o comprido demais', async () => {
    const t = table()
    await t.write('a', '  peixe \n\n de\u200b   água doce. ')
    expect((await t.mine('a')).text).toBe('Peixe de água doce')
    for (const bad of ['   ', '...', '😀😀']) await expect(t.write('b', bad)).rejects.toThrow('com palavras')
    await expect(t.write('b', 'x'.repeat(MAX_TEXT + 1))).rejects.toThrow(`até ${MAX_TEXT}`)
    await expect(t.write('x', 'Peixe')).rejects.toThrow('não está nesta partida')
  })

  it('prazo: começa com ele, e sem limite não tem nenhum', () => {
    expect((table({ answerTimeSec: 60 }).state.snap.turnExpiresAt as number) - Date.now()).toBeGreaterThan(58_000)
    expect(table({ answerTimeSec: 0 }).state.snap.turnExpiresAt).toBeUndefined()
    expect(table({ answerTimeSec: 17, rounds: 4 }).state.snap).toMatchObject({ fiadaTimeSec: 90, fiadaRoundCount: 5 })
  })

  it('prazo vencido fecha com quem escreveu; quem não escreveu vota igual', async () => {
    const t = table()
    await t.write('a')
    await t.expire()
    expect(t.state.phase).toBe('cardVoting')
    // Pro autor da única invenção só sobrou a verdadeira: ele não vota.
    expect(t.pub().expectedIds).toEqual(['b', 'c', 'd'])
    await expect(t.votes('a*')).rejects.toThrow('só assiste')
  })

  it('ninguém inventou nada: pula a votação e mostra a verdadeira', async () => {
    const t = table()
    await t.expire()
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().lastRound!.options).toHaveLength(1)
    expect(t.pub().scores).toEqual({ a: 0, b: 0, c: 0, d: 0 })
  })
})

describe('conversa-fiada: segredo', () => {
  it('escrevendo: nem os textos, nem a definição verdadeira', async () => {
    const t = table()
    await t.write('a')
    const text = JSON.stringify(t.pub())
    expect(text).not.toContain(LIES.a)
    expect(text).not.toContain(WORD.definition)
    expect(t.pub().options).toBeNull()
  })

  it('votando: opções só com número e texto, e ninguém sabe em qual cada um votou', async () => {
    const t = table()
    await t.writeAll()
    await t.votes('a*')
    const pub = t.pub()
    for (const o of pub.options!) expect(Object.keys(o).sort()).toEqual(['number', 'text'])
    expect(pub.lastRound).toBeNull()
    expect(pub.bestLie).toBeNull()
    expect(pub.doneIds).toEqual(['a'])
    expect(JSON.stringify(pub)).not.toMatch(/truth|author|voter/i)
    expect(await t.mine('a')).toEqual({ text: LIES.a, mine: t.optionOf('a'), vote: t.optionOf('*') })
    expect((await t.mine('b')).vote).toBeNull()
  })

  it('a ordem é sorteada: a verdadeira não tem lugar fixo', async () => {
    const places = new Set<number>()
    for (let i = 0; i < 60; i++) {
      const t = table()
      await t.writeAll()
      places.add(t.optionOf('*'))
    }
    expect(places.size).toBeGreaterThan(2)
  })

  it('quem acertou a definição não é avisado: vê só qual opção é a dele', async () => {
    const t = table()
    await t.writeAll({ b: 'livro antigo' })
    expect(await t.mine('b')).toEqual({ text: 'Livro antigo', mine: t.optionOf('*'), vote: null })
  })
})

describe('conversa-fiada: votar e pontuar', () => {
  it('2 pra quem acha a verdadeira, 1 pro autor por pessoa enganada', async () => {
    const t = table()
    await t.writeAll()
    await t.votes('a*', 'ba', 'ca', 'db')
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().scores).toEqual({ a: 4, b: 1, c: 0, d: 0 })
    expect(t.pub().lastRound!.gains).toEqual({ a: 4, b: 1 })
  })

  it('ninguém achou a verdadeira: ficam só os pontos de engano', async () => {
    const t = table()
    await t.writeAll()
    await t.votes('ab', 'ba', 'cb', 'db')
    expect(t.pub().scores).toEqual({ a: 1, b: 3, c: 0, d: 0 })
  })

  it('não vale votar na própria, em opção que não existe, nem com atraso', async () => {
    const t = table()
    await t.writeAll()
    await expect(t.votes('aa')).rejects.toThrow('Essa é a sua')
    await expect(t.play('a', 'vote', { option: 9 })).rejects.toThrow('não está na votação')
    const old = t.pub().moment
    await t.votes('a*', 'b*', 'c*', 'd*')
    await t.play('a', 'next')
    await expect(t.play('a', 'vote', { option: 1 }, old)).rejects.toThrow('já passou')
  })

  it('dá pra trocar o voto; repetir o que fechou a votação não conta de novo', async () => {
    const t = table()
    await t.writeAll()
    await t.votes('ab', 'a*', 'b*', 'c*', 'd*')
    const scores = t.pub().scores
    await t.votes('d*')
    expect(t.pub().scores).toEqual(scores)
    await expect(t.votes('da')).rejects.toThrow('já fechou')
  })

  it('host fecha sem esperar; o segundo toque não fecha a etapa seguinte', async () => {
    const t = table()
    await t.write('a')
    await t.write('b')
    const { moment } = t.pub()
    await expect(t.play('b', 'close')).rejects.toThrow('Só o host')
    await t.play('a', 'close')
    expect(t.state.phase).toBe('cardVoting')
    expect(await t.play('a', 'close', {}, moment)).toEqual({ phaseChanged: null })
    expect(t.state.phase).toBe('cardVoting')
    await t.votes('ca')
    await t.play('a', 'close')
    expect(t.pub().scores.a).toBe(1)
  })
})

describe('conversa-fiada: textos iguais', () => {
  it('escreveu a verdadeira: junta com ela, 2 pontos, e quem vota nela não conta como enganado', async () => {
    const t = table()
    await t.writeAll({ b: 'um livro velho' })
    expect(t.options()).toHaveLength(4)
    await expect(t.votes('bb')).rejects.toThrow('Essa é a sua')
    await t.votes('a*', 'bc', 'c*', 'da')
    expect(t.pub().scores).toEqual({ a: 3, b: 2, c: 3, d: 0 })
  })

  it('duas invenções iguais viram uma, com um ponto pra cada autor', async () => {
    const t = table()
    await t.writeAll({ a: 'Tempero do deserto', b: 'um tempero do deserto!' })
    expect(t.options()).toHaveLength(4)
    expect(t.optionOf('a')).toBe(t.optionOf('b'))
    await t.votes('a*', 'bc', 'ca', 'da')
    expect(t.pub().scores).toEqual({ a: 4, b: 2, c: 1, d: 0 })
  })

  it('todo mundo escreveu a mesma coisa: sem escolha, vai direto pra revelação', async () => {
    const t = table()
    await t.writeAll({ a: 'Peixe grande', b: 'peixe grande', c: 'Peixe grande.', d: 'PEIXE GRANDE' })
    expect(t.state.phase).toBe('roundReveal')
    const known = table()
    await known.writeAll({ a: 'livro velho', b: 'livro velho', c: 'livro antigo', d: 'livro velho' })
    expect(known.pub().scores).toEqual({ a: 2, b: 2, c: 2, d: 2 })
  })

  it('reconhece o mesmo sentido sem confundir com o contrário', () => {
    expect(sameText('Pessoa com medo de altura', 'pessoa que tem medo de altura')).toBe(true)
    expect(sameText('Pessoa com medo de altura', 'Pessoa sem medo de altura')).toBe(false)
    expect(sameText('Barco velho', 'Banco velho')).toBe(false)
    expect(sameAsTruth('livros antigos', WORD)).toBe(true)
    expect(sameAsTruth('Livro velho de receitas de bruxa', WORD)).toBe(false)
    expect(sameAsTruth('Medo de altura', { definition: 'Receio', near: ['medo'] })).toBe(false)
  })

  it('padroniza maiúscula e ponto final', () => {
    expect(polish('  LIVRO VELHO...')).toBe('Livro velho')
    expect(polish('água\tde coco;')).toBe('Água de coco')
    expect(polish('<b>oi</b>')).toBe('<b>oi</b>')
  })
})

describe('conversa-fiada: saída', () => {
  it('quem faltava escrever sai: a escrita fecha sem o texto dele', async () => {
    const t = table()
    for (const id of ['a', 'b', 'c']) await t.write(id)
    await t.leave('d')
    expect(t.state.phase).toBe('cardVoting')
    expect(t.options()).toHaveLength(4)
  })

  it('escreveu e saiu antes de fechar: o texto sai junto', async () => {
    const t = table()
    await t.write('d')
    await t.leave('d')
    for (const id of ['a', 'b', 'c']) await t.write(id)
    expect(t.options().some((o) => o.text === LIES.d)).toBe(false)
  })

  it('saiu na votação: a definição fica na mesa, o voto não, e a votação fecha', async () => {
    const t = table()
    await t.writeAll()
    await t.votes('d*', 'ad', 'b*', 'c*')
    expect(t.state.phase).toBe('roundReveal')
    const u = table()
    await u.writeAll()
    await u.votes('ad', 'b*', 'c*')
    await u.leave('d')
    expect(u.state.phase).toBe('roundReveal')
    expect(u.pub().lastRound!.options).toHaveLength(5)
    expect(u.pub().activePlayerIds).toEqual(['a', 'b', 'c'])
  })

  it('com menos de 3 pessoas acaba, e quem saiu não é coroado', async () => {
    const t = table({}, ['a', 'b', 'c'])
    t.state.snap.fiadaScores = { a: 1, b: 9, c: 0 }
    await t.leave('b')
    expect(t.state.result).toMatchObject({ winner: 'players', winnerPlayerIds: ['a'] })
  })
})

describe('conversa-fiada: palavras e fim', () => {
  it('joga o número de palavras pedido, sem pular nenhuma no toque duplo, e empate divide a coroa', async () => {
    const t = table({ rounds: 3 })
    const words = new Set<unknown>()
    for (let i = 0; i < 3; i++) {
      words.add(t.pub().word)
      expect(t.pub()).toMatchObject({ roundNumber: i + 1, isLast: i === 2 })
      await t.writeAll()
      await t.votes('ab', 'ba', 'cb', 'da')
      const { moment } = t.pub()
      await t.play('a', 'next')
      expect(await t.play('a', 'next', {}, moment)).toEqual({ phaseChanged: null })
    }
    expect(words.size).toBe(3)
    expect(t.state.phase).toBe('reveal')
    expect(t.state.result).toMatchObject({ winner: 'players', winnerPlayerIds: ['a', 'b'] })
    expect(t.pub().bestLie).toMatchObject({ fooledIds: [expect.any(String), expect.any(String)] })
    expect(t.state.room.fiadaUsedWordIds).toHaveLength(3)
  })

  it('ninguém pontuou: sem vencedor', async () => {
    const t = table({ rounds: 3 })
    for (let i = 0; i < 3; i++) { await t.expire(); await t.play('a', 'next') }
    expect(t.state.result).toMatchObject({ winner: 'none' })
  })

  it('não começa com mais de 12, e anota a palavra que está na mesa', () => {
    expect(() => table({}, 'abcdefghijklm'.split(''))).toThrow('até 12')
    expect(conversaFiadaMode.shownContent!({ snap: table().state.snap, phase: 'answering' })).toEqual([{ id: WORD.id }])
  })
})

describe('conversa-fiada: dicionário', () => {
  it('tem pelo menos 120 palavras, sem repetir', () => {
    expect(fiadaWords.length).toBeGreaterThanOrEqual(120)
    expect(new Set(fiadaWords.map((w) => w.id)).size).toBe(fiadaWords.length)
    expect(new Set(fiadaWords.map((w) => w.definition)).size).toBe(fiadaWords.length)
  })

  it.each(fiadaWords.map((w) => [w.word, w] as const))('%s: definição curta, no padrão e que não entrega a palavra', (_, w) => {
    expect(w.kind).toBeTruthy()
    expect(w.near.every(Boolean)).toBe(true)
    // Já sai como sairia se alguém tivesse digitado.
    expect(polish(w.definition)).toBe(w.definition)
    expect(w.definition.length).toBeLessThanOrEqual(48)
    expect(w.definition.toLowerCase()).not.toContain(w.word.slice(0, 6).toLowerCase())
    for (const near of w.near) expect(sameAsTruth(near, w), near).toBe(true)
  })
})
