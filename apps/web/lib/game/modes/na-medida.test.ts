// Regras do modo em memória, sem banco. O caminho completo (engine + Postgres
// + rotas) está em na-medida-engine.test.ts.
import { describe, it, expect } from 'vitest'
import type { ModeActionContext, ModePlayerLeftContext } from '../types'
import { EMPTY_MEMORY } from '../content/draw'
import { medidaPairs } from '../content/library/na-medida'
import { naMedidaMode, type MedidaPrivate, type MedidaState } from './na-medida'
import { cleanClue, lengthFor, lengthOptions, medidorPoints, pointsFor, roundsFor } from './na-medida-rules'

const IDS = ['a', 'b', 'c', 'd']
type Snap = Record<string, unknown>

function table(config: Snap = { medidaLength: 'uma' }, ids = IDS, roomConfig: Snap = {}) {
  const host = ids[0]
  const setup = naMedidaMode.setup({
    players: ids.map((id) => ({ id, isHost: id === host })),
    config, contentSource: 'library', roomConfig, memory: EMPTY_MEMORY,
  })
  if (Array.isArray(setup)) throw new Error('setup sem meta')
  const state = {
    snap: setup.meta as Snap,
    phase: setup.firstPhase as string,
    room: { ...setup.roomConfigPatch } as Snap,
    result: null as Snap | null,
  }
  // Quem começa é sorteado; aqui é sempre o primeiro da lista.
  const order = [state.snap.medidaMedidorId as string, ...(state.snap.medidaQueue as string[])]
  const turn = ids.indexOf(order[0])
  const straight = order.map((id) => ids[(ids.indexOf(id) - turn + ids.length) % ids.length])
  state.snap = { ...state.snap, medidaMedidorId: straight[0], medidaQueue: straight.slice(1), medidaTarget: 50 }

  const ctx = (playerId: string, args: Snap = {}) => ({
    gameId: 'g', playerId, phase: state.phase, args, snap: state.snap,
    db: { game: { findUnique: async () => ({ room: { hostPlayerId: host } }) } },
    updateSnap: async (patch: Snap) => { state.snap = { ...state.snap, ...patch } },
    updateRoomConfig: async (patch: Snap) => { state.room = { ...state.room, ...patch } },
    drawMemory: async () => EMPTY_MEMORY,
    updatePhase: async (phase: string) => { state.phase = phase },
    finalizeReveal: async () => {
      const result = naMedidaMode.resolveOutcome({ assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: state.snap })
      state.phase = 'reveal'
      state.result = result as unknown as Snap
      return result
    },
  }) as unknown as ModeActionContext
  const pub = () => naMedidaMode.publicState!({ snap: state.snap, phase: state.phase, hostPlayerId: host }).medida as MedidaState
  const play = (playerId: string, move: string, args: Snap = {}) =>
    naMedidaMode.actions!.playMedida(ctx(playerId, { move, moment: pub().moment, ...args })) as Promise<{ phaseChanged: string | null }>
  const mine = (playerId: string) => naMedidaMode.actions!.getMyMedida(ctx(playerId)) as Promise<MedidaPrivate>
  /** Manda o exemplo e põe o ponto num lugar conhecido. */
  const clue = async (target = 50) => {
    await play(pub().medidorId, 'clue', { text: 'Comer pizza de ontem' })
    state.snap = { ...state.snap, medidaTarget: target }
  }
  const place = (playerId: string, value: number) => play(playerId, 'place', { value })
  const leave = (id: string) => naMedidaMode.onPlayerLeft!({ ...ctx(''), departedPlayerId: id } as unknown as ModePlayerLeftContext)
  return { state, pub, play, mine, clue, place, leave, host }
}

describe('na-medida: pontos', () => {
  it('cada faixa vale até o limite dela, dos dois lados', () => {
    for (const side of [1, -1]) {
      const at = (distance: number) => pointsFor(50, 50 + side * distance)
      expect([0, 4, 5, 10, 11, 18, 19, 28, 29, 50].map(at)).toEqual([4, 4, 3, 3, 2, 2, 1, 1, 0, 0])
    }
    expect(pointsFor(0, 100)).toBe(0)
  })
  it('o Medidor ganha a média arredondada de quem confirmou', () => {
    expect(medidorPoints([])).toBe(0)
    expect(medidorPoints([4, 3])).toBe(4)
    expect(medidorPoints([4, 0, 0])).toBe(1)
    expect(medidorPoints([1, 0, 0])).toBe(0)
  })
  it('a rodada soma tudo no placar', async () => {
    const t = table()
    await t.clue(50)
    await t.place('b', 53)
    await t.place('c', 60)
    expect(t.state.phase).toBe('medidaGuess')
    expect(await t.place('d', 90)).toEqual({ phaseChanged: 'roundReveal' })
    expect(t.pub().scores).toEqual({ a: 2, b: 4, c: 3, d: 0 })
    expect(t.pub().lastRound).toMatchObject({ target: 50, medidorPoints: 2, points: { b: 4, c: 3, d: 0 }, guesses: { b: 53, c: 60, d: 90 } })
  })
})

describe('na-medida: jeito de jogar', () => {
  it('sem escolha é péssimo a perfeito; com opostos, a régua muda e continua no mesmo jeito', async () => {
    expect(table().pub()).toMatchObject({ style: 'situacao', ruler: { left: 'Péssimo', right: 'Perfeito' } })
    const t = table({ medidaLength: 'uma', medidaStyle: 'opostos' })
    const known = new Set(medidaPairs.map((p) => p.id))
    const id = () => (t.state.snap.medidaPair as { id: string }).id
    expect(t.pub().style).toBe('opostos')
    expect(known.has(id())).toBe(true)
    await t.play('a', 'swap')
    expect(known.has(id())).toBe(true)
    await t.play('a', 'skip')
    expect(known.has(id())).toBe(true)
  })
})

describe('na-medida: segredo', () => {
  it('todos veem a régua desde o começo, e só o Medidor sabe o ponto e o assunto', async () => {
    const t = table()
    const { left, right, idea } = t.state.snap.medidaPair as { left: string; right: string; idea: string }
    expect((await t.mine('a')).secret).toEqual({ left, right, idea, target: 50, canSwap: true })
    expect(await t.mine('b')).toEqual({ secret: null, guess: null })
    expect(t.pub().ruler).toEqual({ left, right, clue: null })
    expect(JSON.stringify(t.pub())).not.toMatch(/target|idea/i)
    // Girou de novo: a mesa sabe, mas não o que caiu.
    const before = t.pub().moment
    await t.play('a', 'swap')
    expect((t.state.snap.medidaPair as { idea: string }).idea).not.toBe(idea)
    expect(t.pub().moment).not.toBe(before)
    expect(JSON.stringify(t.pub())).not.toMatch(/target/i)
  })
  it('o ponto não muda nada no que os outros recebem, em nenhuma fase antes da revelação', async () => {
    const seen = async (target: number) => {
      const t = table()
      const pair = medidaPairs[0]
      t.state.snap = { ...t.state.snap, medidaPair: pair, medidaTarget: target }
      const out = [JSON.stringify([t.pub(), await t.mine('b')])]
      await t.clue(target)
      await t.place('d', 100)
      await t.place('b', 10)
      out.push(JSON.stringify([t.pub(), await t.mine('b'), await t.mine('c')]))
      return out
    }
    expect(await seen(3)).toEqual(await seen(97))
  })
  it('com o exemplo na mesa, diz quem confirmou e nunca onde, na ordem da mesa', async () => {
    const t = table()
    await t.clue()
    await t.place('d', 87)
    await t.place('b', 13)
    expect(t.pub().confirmedIds).toEqual(['b', 'd'])
    expect(t.pub().ruler?.clue).toBe('Comer pizza de ontem')
    expect(t.pub().lastRound).toBeNull()
    expect(JSON.stringify(t.pub())).not.toMatch(/87|13|target|guess/)
    expect(await t.mine('d')).toEqual({ secret: null, guess: 87 })
    expect((await t.mine('c')).guess).toBeNull()
  })
  it('a partida que acaba no meio não conta o ponto da rodada aberta', async () => {
    const t = table({ medidaLength: 'uma' }, ['a', 'b', 'c'])
    await t.clue(77)
    await t.leave('c')
    expect(t.state.phase).toBe('reveal')
    expect(JSON.stringify([t.pub(), t.state.result])).not.toContain('77')
  })
})

describe('na-medida: jogadas', () => {
  it('dá pra mudar o ponteiro até fechar, e só conta o último', async () => {
    const t = table()
    await t.clue(50)
    await t.place('b', 0)
    await t.place('b', 0)
    await t.place('b', 50)
    expect(t.pub().confirmedIds).toEqual(['b'])
    await t.place('c', 0)
    await t.place('d', 0)
    expect(t.pub().scores).toEqual({ a: 1, b: 4, c: 0, d: 0 })
    await expect(t.place('c', 50)).rejects.toThrow('já fechou')
  })
  it('ponteiro atrasado da rodada passada não vale na nova', async () => {
    const t = table()
    await t.clue()
    const old = t.pub().moment
    await t.play('a', 'close')
    await t.play('a', 'next')
    await t.play('b', 'clue', { text: 'Outro' })
    await expect(t.play('c', 'place', { moment: old, value: 50 })).rejects.toThrow('já fechou')
    expect(t.pub().confirmedIds).toEqual([])
  })
  it('recusa ponteiro fora da régua, do Medidor e de quem não joga', async () => {
    const t = table()
    await expect(t.place('b', 50)).rejects.toThrow()
    await t.clue()
    for (const value of [-1, 101, 50.5, NaN]) await expect(t.place('b', value)).rejects.toThrow('fora da régua')
    await expect(t.place('a', 50)).rejects.toThrow('Medidor')
    await expect(t.place('zz', 50)).rejects.toThrow('partida')
  })
  it('só o Medidor dá o exemplo, limpo e curto; o segundo toque não troca o texto', async () => {
    const t = table()
    await expect(t.play('b', 'clue', { text: 'Oi' })).rejects.toThrow('Medidor')
    await expect(t.play('a', 'clue', { text: ' \n\u200b ' })).rejects.toThrow('Escreva')
    await expect(t.play('a', 'clue', { text: 'x'.repeat(61) })).rejects.toThrow('60')
    await t.play('a', 'clue', { text: '  Comer\n\n pizza   de ontem ' })
    expect(await t.play('a', 'clue', { text: 'Outro' })).toEqual({ phaseChanged: null })
    expect(t.pub().ruler?.clue).toBe('Comer pizza de ontem')
    expect(cleanClue('a\u202Eb\tc')).toBe('a b c')
  })
  it('troca a régua uma vez por rodada, e o exemplo escrito pra antiga é recusado', async () => {
    const t = table()
    const pairId = () => (t.state.snap.medidaPair as { id: string }).id
    const [first, old] = [pairId(), t.pub().moment]
    await expect(t.play('b', 'swap')).rejects.toThrow('Medidor')
    await t.play('a', 'swap')
    const second = pairId()
    expect(second).not.toBe(first)
    await t.play('a', 'swap')
    await t.play('a', 'swap', { moment: old })
    expect(pairId()).toBe(second)
    expect((await t.mine('a')).secret?.canSwap).toBe(false)
    await expect(t.play('a', 'clue', { moment: old, text: 'Oi' })).rejects.toThrow('mudou')
    expect(t.state.room.medidaUsedIds).toEqual([first, second])
  })
  it('só o host fecha, pula e avança, e o segundo toque não pula rodada', async () => {
    const t = table()
    for (const move of ['close', 'skip', 'next']) await expect(t.play('b', move)).rejects.toThrow('host')
    await t.clue()
    const { moment } = t.pub()
    await t.place('b', 50)
    await t.play('a', 'close')
    expect(await t.play('a', 'close')).toEqual({ phaseChanged: null })
    await t.play('a', 'next')
    expect(await t.play('a', 'next', { moment })).toEqual({ phaseChanged: null })
    expect(t.pub()).toMatchObject({ round: 2, medidorId: 'b' })
  })
  it('ninguém confirmou: o host fecha e a rodada não vale nada', async () => {
    const t = table()
    await t.clue()
    await t.play('a', 'close')
    expect(t.pub().lastRound).toMatchObject({ guesses: {}, medidorPoints: 0 })
    expect(Object.values(t.pub().scores)).toEqual([0, 0, 0, 0])
  })
  it('Medidor demora: o host passa a vez, uma só por toque', async () => {
    const t = table()
    const { moment } = t.pub()
    await t.play('a', 'skip')
    await t.play('a', 'skip', { moment })
    expect(t.pub()).toMatchObject({ round: 2, totalRounds: 4, medidorId: 'b', skipped: 'passou' })
  })
})

describe('na-medida: partida', () => {
  /** Joga até o fim, com todo mundo no mesmo lugar, e devolve quem foi Medidor. */
  async function playAll(t: ReturnType<typeof table>) {
    const turns: string[] = []
    while (t.state.phase !== 'reveal') {
      const { medidorId, activePlayerIds } = t.pub()
      turns.push(medidorId)
      await t.clue(50)
      for (const id of activePlayerIds) if (id !== medidorId) await t.place(id, id === 'b' ? 50 : 100)
      await t.play('a', 'next')
    }
    return turns
  }
  it('em uma ou duas voltas, todo mundo é Medidor o mesmo tanto', async () => {
    expect(await playAll(table({ medidaLength: 'uma' }))).toEqual(['a', 'b', 'c', 'd'])
    expect(await playAll(table({ medidaLength: 'duas' }))).toEqual(['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd'])
  })
  it('quem começa muda de partida pra partida', () => {
    const starts = new Set(Array.from({ length: 60 }, () => {
      const setup = naMedidaMode.setup({ players: IDS.map((id) => ({ id, isHost: false })), config: {}, contentSource: 'library', roomConfig: {}, memory: EMPTY_MEMORY })
      return (setup as { meta: Snap }).meta.medidaMedidorId
    }))
    expect(starts.size).toBeGreaterThan(1)
  })
  it('tamanho da partida: rodadas fixas só com mais de 8 pessoas', () => {
    expect(lengthOptions(8)).not.toContain('oito')
    expect(lengthFor('oito', 12)).toBe('oito')
    expect(lengthFor('oito', 5)).toBe('uma')
    expect([3, 6, 16].map((n) => lengthFor(null, n))).toEqual(['duas', 'uma', 'oito'])
    expect([roundsFor('oito', 16), roundsFor('uma', 16), roundsFor('duas', 5)]).toEqual([8, 16, 10])
  })
  it('ganha quem somar mais, com os destaques das rodadas', async () => {
    const t = table()
    await playAll(t)
    expect(t.state.result).toMatchObject({ winner: 'players', winnerPlayerIds: ['b'], reason: '12 pontos' })
    expect(t.pub().highlights).toEqual({
      bullseyes: { playerIds: ['b'], count: 3 },
      clearest: { playerId: 'a', clue: 'Comer pizza de ontem', points: 1 },
    })
  })
  it('empate divide a coroa, e sem ponto nenhum não tem coroa', async () => {
    const t = table()
    const over = (scores: Snap) => naMedidaMode.resolveOutcome({ assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: { ...t.state.snap, medidaScores: scores } })
    expect(over({ a: 5, b: 5, c: 1 }).winnerPlayerIds).toEqual(['a', 'b'])
    expect(over({ a: 0, b: 0, c: 0 }).winner).toBe('none')
  })
  it('a memória de réguas vai pra sala, e cada uma conta como vista assim que aparece', async () => {
    const t = table({}, IDS, { medidaUsedIds: ['velha'] })
    const shown = () => naMedidaMode.shownContent!({ snap: t.state.snap, phase: t.state.phase })
    expect(t.state.room.medidaUsedIds).toHaveLength(2)
    const now = () => [{ id: (t.state.snap.medidaPair as { id: string }).id }]
    const first = now()
    expect(shown()).toEqual(first)
    await t.play('a', 'swap')
    expect(shown()).toEqual(now())
    expect(shown()).not.toEqual(first)
  })
})

describe('na-medida: alguém sai', () => {
  it('Medidor sai antes do exemplo: a rodada não vale e passa pro próximo', async () => {
    const t = table()
    await t.leave('a')
    expect(t.state.phase).toBe('medidaClue')
    expect(t.pub()).toMatchObject({ medidorId: 'b', round: 2, skipped: 'saiu', activePlayerIds: ['b', 'c', 'd'] })
  })
  it('Medidor sai depois do exemplo: a rodada segue, sem ponto pra ele', async () => {
    const t = table()
    await t.clue(50)
    await t.place('b', 50)
    await t.leave('a')
    expect(t.state.phase).toBe('medidaGuess')
    await t.place('c', 50)
    await t.place('d', 50)
    expect(t.pub().lastRound?.medidorPoints).toBeNull()
    expect(t.pub().scores).toEqual({ a: 0, b: 4, c: 4, d: 4 })
  })
  it('quem faltava confirmar sai: fecha com os outros', async () => {
    const t = table()
    await t.clue()
    await t.place('b', 50)
    await t.place('c', 50)
    await t.leave('d')
    expect(t.state.phase).toBe('roundReveal')
    expect(Object.keys(t.pub().lastRound!.guesses)).toEqual(['b', 'c'])
  })
  it('quem saiu não volta como Medidor, e o último da fila saindo encerra', async () => {
    const t = table()
    await t.leave('c')
    expect(t.pub().totalRounds).toBe(3)
    t.state.snap = { ...t.state.snap, medidaQueue: [] }
    await t.clue()
    await t.play('a', 'close')
    await t.play('a', 'next')
    expect(t.state.phase).toBe('reveal')
  })
  it('com menos de 3 a partida acaba, sem coroar quem saiu', async () => {
    const t = table({}, ['a', 'b', 'c'])
    t.state.snap = { ...t.state.snap, medidaScores: { a: 1, b: 9, c: 0 } }
    await t.leave('b')
    expect(t.state.result).toMatchObject({ winnerPlayerIds: ['a'] })
  })
})

it('a ordem é a da lista, girada', () => {
  const t = table({ medidaLength: 'duas' }, ['a', 'b', 'c'])
  expect([t.state.snap.medidaMedidorId, ...(t.state.snap.medidaQueue as string[])]).toEqual(['a', 'b', 'c', 'a', 'b', 'c'])
})
