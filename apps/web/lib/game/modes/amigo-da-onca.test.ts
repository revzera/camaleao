// Regras do modo em memória, sem banco: os helpers do engine viram um objeto
// que guarda snap e fase. O caminho completo (engine + Postgres + rotas) está
// em amigo-da-onca-engine.test.ts.
import { describe, it, expect } from 'vitest'
import type { ModeActionContext, ModePlayerLeftContext } from '../types'
import { amigoDaOncaMode } from './amigo-da-onca'
import { computeAwards } from './amigo-da-onca-awards'
import { EMPTY_MEMORY } from '../content/draw'
import { oncaCards } from '../content/library/amigo-da-onca'

const IDS = ['a', 'b', 'c', 'd']
type Snap = Record<string, unknown>

function table(config: Snap = {}, ids = IDS, host = ids[0], roomConfig: Snap = {}) {
  const setup = amigoDaOncaMode.setup({
    players: ids.map((id) => ({ id, isHost: id === host })),
    config, contentSource: 'library', roomConfig, memory: EMPTY_MEMORY,
  })
  if (Array.isArray(setup)) throw new Error('setup sem meta')
  const state = {
    snap: setup.meta as Snap,
    phase: setup.firstPhase as string,
    room: { ...setup.roomConfigPatch } as Snap,
    host,
    result: null as Snap | null,
  }
  const ctx = (playerId: string, args: Snap = {}) => ({
    gameId: 'g', playerId, phase: state.phase, args, snap: state.snap,
    db: { game: { findUnique: async () => ({ room: { hostPlayerId: state.host } }) } },
    updateSnap: async (patch: Snap) => { state.snap = { ...state.snap, ...patch } },
    updateRoomConfig: async (patch: Snap) => { state.room = { ...state.room, ...patch } },
    drawMemory: async () => EMPTY_MEMORY,
    updatePhase: async (phase: string) => { state.phase = phase },
    finalizeReveal: async (input?: { extra?: Snap }) => {
      const result = amigoDaOncaMode.resolveOutcome({
        assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: state.snap,
      })
      state.phase = 'reveal'
      state.result = { ...result, ...input?.extra }
      return result
    },
  }) as unknown as ModeActionContext
  const pub = () => {
    const out = amigoDaOncaMode.publicState!({ snap: state.snap, phase: state.phase, hostPlayerId: state.host })
    return out.onca as {
      ballot: string; card: unknown; readerId: string | null; votedPlayerIds: string[]
      revoteCandidates: string[] | null; scores: Record<string, number>; hasWinner: boolean; lastRound: Snap | null
    }
  }
  const act = (name: string, playerId = host, args?: Snap) => amigoDaOncaMode.actions![name](ctx(playerId, args)) as Promise<{ phaseChanged: string | null }>
  const vote = (playerId: string, targetId: string, ballot = pub().ballot) => act('submitCardVote', playerId, { targetId, ballot })
  /** "ab" = a vota em b. */
  const votes = async (...pairs: string[]) => { for (const p of pairs) await vote(p[0], p[1]) }
  const leave = (id: string) => amigoDaOncaMode.onPlayerLeft!({ ...ctx(''), departedPlayerId: id } as unknown as ModePlayerLeftContext)
  return { state, pub, act, vote, votes, leave }
}

describe('amigo-da-onca: votação', () => {
  it('o mais votado leva a carta inteira quando todos votam', async () => {
    const t = table()
    expect(t.state.phase).toBe('cardVoting')
    await t.votes('ab', 'bb', 'cb')
    expect(t.state.phase).toBe('cardVoting')
    await t.vote('d', 'a')
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().scores).toEqual({ a: 0, b: 2, c: 0, d: 0 })
  })

  it('durante o voto, o estado público diz quem votou e nunca em quem', async () => {
    const t = table()
    await t.votes('ab')
    const pub = t.pub()
    expect(pub.votedPlayerIds).toEqual(['a'])
    expect(pub.lastRound).toBeNull()
    expect(JSON.stringify(pub)).not.toContain('"a":"b"')
    expect(pub).not.toHaveProperty('votes')
  })

  it('trocar de voto conta; repetir o mesmo não', async () => {
    const t = table()
    await t.votes('ab', 'ac', 'ac', 'ab')
    expect(t.state.snap.oncaSwitches).toEqual({ a: 2 })
    expect(t.pub().votedPlayerIds).toEqual(['a'])
  })

  it('recusa voto de fora, em quem não joga e de uma votação que já passou', async () => {
    const t = table()
    await expect(t.vote('x', 'a')).rejects.toThrow('não está nesta partida')
    await expect(t.vote('a', 'x')).rejects.toThrow('não está na votação')
    const old = t.pub().ballot
    await t.votes('ab', 'bb', 'cb', 'db')
    await t.act('advanceReveal')
    await expect(t.vote('a', 'b', old)).rejects.toThrow('já fechou')
  })

  it('host fecha sem esperar todos, mas não sem nenhum voto', async () => {
    const t = table()
    await expect(t.act('skipPendingAnswers')).rejects.toThrow('Ninguém votou')
    await t.votes('ac')
    await t.act('skipPendingAnswers')
    expect(t.pub().scores.c).toBe(2)
  })
})

describe('amigo-da-onca: empate', () => {
  it('abre revota de 10s só entre os empatados', async () => {
    const t = table()
    await t.votes('ab', 'bb', 'cc', 'dc')
    expect(t.state.phase).toBe('cardVoting')
    expect(t.pub().revoteCandidates).toEqual(['b', 'c'])
    expect(t.pub().votedPlayerIds).toEqual([])
    const left = (t.state.snap.turnExpiresAt as number) - Date.now()
    expect(left).toBeGreaterThan(8_000)
    expect(left).toBeLessThanOrEqual(10_000)
    await expect(t.vote('a', 'd')).rejects.toThrow('não está na votação')
    await t.votes('ab', 'bb', 'cc', 'db')
    expect(t.pub().scores).toEqual({ a: 0, b: 2, c: 0, d: 0 })
    expect(t.state.snap.turnExpiresAt).toBeUndefined()
    // O resultado leva as duas votações: a primeira vale pros prêmios.
    expect(t.pub().lastRound).toMatchObject({
      votes: { a: 'b', b: 'b', c: 'c', d: 'c' },
      revote: { a: 'b', b: 'b', c: 'c', d: 'b' },
    })
  })

  it('com a revota aberta, os votos dela não saem pra sala; sem revota, o campo não existe', async () => {
    const t = table()
    await t.votes('ab', 'bb', 'cc', 'dc')
    await t.vote('a', 'c')
    expect(t.pub().lastRound).toBeNull()
    expect(JSON.stringify(t.pub())).not.toContain('"a":"c"')
    const clear = table()
    await clear.votes('ab', 'bb', 'cb', 'dc')
    expect(clear.pub().lastRound).not.toHaveProperty('revote')
  })

  it('empatou de novo: meia carta pra cada', async () => {
    const t = table()
    await t.votes('ab', 'bb', 'cc', 'dc')
    await t.votes('ab', 'bb', 'cc', 'dc')
    expect(t.pub().scores).toEqual({ a: 0, b: 1, c: 1, d: 0 })
  })

  it('quatro empatados também levam meia cada', async () => {
    const t = table()
    await t.votes('aa', 'bb', 'cc', 'dd')
    await t.votes('aa', 'bb', 'cc', 'dd')
    expect(t.pub().scores).toEqual({ a: 1, b: 1, c: 1, d: 1 })
  })

  it('revota que vence sem nenhum voto mantém o empate', async () => {
    const t = table()
    await t.votes('ab', 'bb', 'cc', 'dc')
    await t.act('skipPendingAnswers')
    expect(t.pub().scores).toEqual({ a: 0, b: 1, c: 1, d: 0 })
  })
})

describe('amigo-da-onca: leitor', () => {
  it('a votação já abre, e a carta só chega em quem lê, até a revelação', async () => {
    const t = table({ oncaReaderId: 'c' })
    expect(t.state.phase).toBe('cardVoting')
    expect(t.pub().card).toBeNull()
    expect(t.pub().readerId).toBe('c')
    expect(await t.act('getMyCard', 'c')).toMatchObject({ card: { id: expect.any(String) } })
    expect(await t.act('getMyCard', 'a')).toMatchObject({ card: null })
    // Na revota também não: a carta só abre pra todos na revelação.
    await t.votes('ab', 'bb', 'cc', 'dc')
    expect(t.pub().card).toBeNull()
    await t.votes('ab', 'bb', 'cb', 'dc')
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().card).not.toBeNull()
    expect(await t.act('getMyCard', 'c')).toMatchObject({ card: null })
  })

  it('leitor que sai passa a leitura pro host, mesmo que o host mude', async () => {
    const t = table({ oncaReaderId: 'c' })
    await t.leave('c')
    expect(t.pub().readerId).toBe('a')
    t.state.host = 'b'
    expect(t.pub().readerId).toBe('b')
    expect(await t.act('getMyCard', 'b')).toMatchObject({ card: { id: expect.any(String) } })
  })
})

describe('amigo-da-onca: fim e saída', () => {
  it('acaba quando alguém junta a meta, e o segundo toque não pula carta', async () => {
    const t = table({ oncaGoal: 4 })
    for (let i = 0; i < 4; i++) {
      await t.votes('ab', 'bb', 'cb', 'da')
      expect(t.pub().hasWinner).toBe(i === 3)
      await t.act('advanceReveal')
      expect(await t.act('advanceReveal')).toEqual({ phaseChanged: null })
    }
    expect(t.state.phase).toBe('reveal')
    expect(t.state.result).toMatchObject({ winner: 'players', winnerPlayerIds: ['b'] })
  })

  it('dois chegam juntos na meta por meia carta: os dois são coroados', async () => {
    const t = table({ oncaGoal: 4 })
    t.state.snap.oncaScores = { a: 0, b: 7, c: 7, d: 0 }
    await t.votes('ab', 'bb', 'cc', 'dc')
    await t.votes('ab', 'bb', 'cc', 'dc')
    await t.act('advanceReveal')
    expect(t.state.result).toMatchObject({ winnerPlayerIds: ['b', 'c'] })
  })

  it('quem faltava votar sai: a votação fecha', async () => {
    const t = table()
    await t.votes('ab', 'bb', 'cb')
    await t.leave('d')
    expect(t.state.phase).toBe('roundReveal')
  })

  it('voto em quem saiu volta a ficar pendente', async () => {
    const t = table()
    await t.votes('ad', 'bb')
    await t.leave('d')
    expect(t.state.phase).toBe('cardVoting')
    expect(t.pub().votedPlayerIds).toEqual(['b'])
  })

  it('empatado sai na revota: quem sobrou leva a carta inteira', async () => {
    const t = table()
    await t.votes('ab', 'bb', 'cc', 'dc')
    await t.leave('c')
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().scores.b).toBe(2)
  })

  it('com menos de 3 pessoas a partida acaba, sem coroar quem saiu', async () => {
    const t = table({}, ['a', 'b', 'c'])
    await t.votes('ab', 'bb', 'cb')
    await t.leave('b')
    expect(t.state.phase).toBe('reveal')
    expect(t.state.result).toMatchObject({ winner: 'none' })
  })
})

describe('amigo-da-onca: prêmios', () => {
  const round = (votes: Record<string, string>) => ({ cardId: 'x', text: '', theme: 'caos', votes, shares: {} })
  const get = (rounds: ReturnType<typeof round>[], switches = {}) =>
    Object.fromEntries(computeAwards(IDS, rounds, switches).map((a) => [a.id, a]))

  it('dá cada prêmio pelo seu critério', () => {
    const awards = get([
      round({ a: 'a', b: 'c', c: 'a', d: 'a' }),
      round({ a: 'a', b: 'c', c: 'd', d: 'a' }),
    ], { d: 3 })
    expect(awards.narcisista).toMatchObject({ playerIds: ['a'], count: 2 })
    expect(awards.perseguidor).toMatchObject({ playerIds: ['b', 'd'], count: 2 })
    expect(awards.maria).toMatchObject({ playerIds: ['a', 'd'], count: 2 })
    expect(awards['do-contra']).toMatchObject({ playerIds: ['b'], count: 2 })
    expect(awards.santinho).toMatchObject({ playerIds: ['b'], count: 0 })
    expect(awards.indeciso).toMatchObject({ playerIds: ['d'], count: 3 })
  })

  it('perseguidor sozinho diz quem ele perseguiu, e voto em si não conta', () => {
    const awards = get([round({ a: 'a', b: 'c' }), round({ a: 'a', b: 'c' })])
    expect(awards.perseguidor).toEqual({ id: 'perseguidor', playerIds: ['b'], count: 2, targetId: 'c' })
  })

  it('não inventa prêmio quando nada aconteceu ou valeu pra todos', () => {
    expect(get([])).toEqual({})
    expect(get([round({ a: 'b', b: 'c', c: 'd', d: 'a' })])).toEqual({})
  })
})

describe('amigo-da-onca: baralho', () => {
  it('ids únicos, textos únicos e sempre uma pergunta sobre "quem"', () => {
    expect(new Set(oncaCards.map((c) => c.id)).size).toBe(oncaCards.length)
    expect(new Set(oncaCards.map((c) => c.text)).size).toBe(oncaCards.length)
    for (const c of oncaCards) {
      expect(c.text).toMatch(/^Quem .+\?$/)
      // Mais que isso não cabe na carta.
      expect(c.text.length, c.text).toBeLessThanOrEqual(66)
    }
  })

  it('carta adulta só sai com o baralho adulto ligado', () => {
    const normal = oncaCards.filter((c) => c.deck === 'normal')
    const cardOf = (adult: boolean, used: string[]) =>
      table({ oncaAdult: adult }, IDS, 'a', { oncaUsedCardIds: used }).state.snap as { oncaCard: { id: string; deck: string }; oncaUsedCardIds: string[] }
    let used: string[] = []
    for (let i = 0; i < normal.length; i++) {
      const snap = cardOf(false, used)
      expect(snap.oncaCard.deck).toBe('normal')
      used = snap.oncaUsedCardIds
    }
    expect(new Set(used).size).toBe(normal.length)
    // Baralho esgotado: volta pela carta que saiu há mais tempo.
    expect(cardOf(false, used).oncaCard.id).toBe(used[0])
    // Com o adulto ligado, as que faltam sair são justamente as adultas.
    expect(cardOf(true, used).oncaCard.deck).toBe('adulto')
  })

  it('a memória das cartas vai pra sala a cada carta nova', async () => {
    const t = table()
    expect(t.state.room.oncaUsedCardIds).toHaveLength(1)
    await t.votes('ab', 'bb', 'cb', 'db')
    await t.act('advanceReveal')
    expect(t.state.room.oncaUsedCardIds).toHaveLength(2)
  })
})

describe('amigo-da-onca: leque do final', () => {
  it('o resultado traz as cartas reveladas, com texto, tema e quem levou, na ordem', async () => {
    const t = table({ oncaGoal: 4 })
    const seen: string[] = []
    for (let i = 0; i < 4; i++) {
      seen.push((t.state.snap.oncaCard as { text: string }).text)
      await t.votes('ab', 'bb', 'cb', 'da')
      await t.act('advanceReveal')
    }
    expect(t.state.phase).toBe('reveal')
    const cards = t.state.result!.oncaCards as Snap[]
    expect(cards.map((c) => c.text)).toEqual(seen)
    for (const c of cards) {
      expect(Object.keys(c).sort()).toEqual(['shares', 'text', 'theme'])
      expect(Object.keys(c.shares as Snap)).toEqual(['b'])
    }
  })
})
