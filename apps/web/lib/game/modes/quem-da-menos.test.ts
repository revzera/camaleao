// Regras do Quem Dá Menos em memória, sem banco.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ModeActionContext, ModePlayerLeftContext } from '../types'
import { EMPTY_MEMORY } from '../content/draw'
import { quemDaMenosMode as mode, type LeilaoPrivate, type LeilaoState } from './quem-da-menos'
import { isOver, LEILAO_OPEN_SEC, LEILAO_INTRO_MS, type LeilaoResult } from './quem-da-menos-rules'

type Snap = Record<string, unknown>
const WORDS = ['Alfa', 'Beta', 'Gama', 'Delta', 'Epsilon', 'Zeta', 'Teta']

/** Time 0: a (pivô), b, e. Time 1: c (pivô), d. O time 0 abre a primeira. */
function table(config: Snap = {}) {
  const ids = ['a', 'b', 'c', 'd', 'e']
  const setup = mode.setup({ players: ids.map((id) => ({ id, isHost: id === 'a' })), config, contentSource: 'library', roomConfig: {}, memory: EMPTY_MEMORY })
  if (Array.isArray(setup)) throw new Error('setup sem meta')
  const teams = [{ pivotId: 'a', playerIds: ['a', 'b', 'e'] }, { pivotId: 'c', playerIds: ['c', 'd'] }]
  const state = { snap: { ...setup.meta, leilaoTeams: teams, leilaoWords: WORDS, leilaoFirst: 0 } as Snap, phase: 'leilaoTeams', result: null as Snap | null }
  const ctx = (playerId: string, args: Snap = {}) => ({
    gameId: 'g', playerId, phase: state.phase, args, snap: state.snap,
    db: { game: { findUnique: async () => ({ room: { hostPlayerId: 'a' } }) } },
    updateSnap: async (patch: Snap) => { state.snap = { ...state.snap, ...patch } },
    updateRoomConfig: async () => {},
    drawMemory: async () => EMPTY_MEMORY,
    updatePhase: async (phase: string) => { state.phase = phase },
    finalizeReveal: async () => {
      state.result = mode.resolveOutcome({ assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: state.snap }) as unknown as Snap
      state.phase = 'reveal'
    },
  }) as unknown as ModeActionContext
  const pub = () => mode.publicState!({ snap: state.snap, phase: state.phase, hostPlayerId: 'a' }).leilao as LeilaoState
  const play = (id: string, move: string, args: Snap = {}) => mode.actions!.playLeilao(ctx(id, { move, moment: pub().moment, ...args }))
  const mine = (id: string) => mode.actions!.getMyLeilao(ctx(id)) as Promise<LeilaoPrivate>
  const expire = () => mode.actions!.skipPendingAnswers(ctx(''))
  const leave = (id: string) => mode.onPlayerLeft!({ ...ctx(''), departedPlayerId: id } as unknown as ModePlayerLeftContext)
  const ready = () => vi.advanceTimersByTime(LEILAO_INTRO_MS)
  /** Joga a palavra inteira: o time que abre promete 1 e acerta, ou não. */
  const word = async (hit: boolean) => {
    const speaker = pub().turn === 0 ? 'b' : 'd'
    await play(speaker, 'bid', { n: 1 }); ready()
    await play(speaker, hit ? 'hit' : 'miss')
  }
  return { state, pub, play, mine, expire, leave, ready, word }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('times', () => {
  it('divide todo mundo, cada time com um pivô', () => {
    const teams = mode.setup({ players: ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, isHost: id === 'a' })), config: {}, contentSource: 'library', roomConfig: {}, memory: EMPTY_MEMORY })
    if (Array.isArray(teams)) throw new Error('setup sem meta')
    const [x, y] = teams.meta!.leilaoTeams as LeilaoState['teams']
    expect([...x.playerIds, ...y.playerIds].sort()).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(x.playerIds).toContain(x.pivotId)
    expect(y.playerIds).toContain(y.pivotId)
    expect(new Set(teams.meta!.leilaoWords as string[]).size).toBe(7)
  })
  it('vira pivô e troca de time, sem deixar um time vazio', async () => {
    const t = table()
    await t.play('b', 'pivot')
    expect(t.pub().teams[0].pivotId).toBe('b')
    await t.play('b', 'swap', { to: 1 })
    expect(t.pub().teams).toEqual([{ pivotId: 'a', playerIds: ['a', 'e'] }, { pivotId: 'c', playerIds: ['c', 'd', 'b'] }])
    await t.play('b', 'swap', { to: 1 })
    expect(t.pub().teams[1].playerIds).toHaveLength(3)
    await expect(t.play('e', 'swap', { to: 1 })).rejects.toThrow('gente de menos')
    await expect(t.play('b', 'begin')).rejects.toThrow('host')
  })
})

describe('segredo', () => {
  it('a palavra da vez e as próximas não saem em público, nem pros pivôs', async () => {
    const t = table()
    expect((await t.mine('b')).words).toBeNull()
    await t.play('a', 'begin')
    for (const id of ['b', 'd', 'e']) expect((await t.mine(id)).words).toEqual(WORDS)
    for (const id of ['a', 'c', 'fora']) expect((await t.mine(id)).words).toBeNull()
    const hidden = () => WORDS.filter((w) => JSON.stringify(t.pub()).includes(w))
    expect(hidden()).toEqual([])
    await t.play('b', 'bid', { n: 1 })
    expect(hidden()).toEqual([])
    t.ready()
    await t.play('b', 'hit')
    expect(hidden()).toEqual(['Alfa'])
  })
})

describe('leilão', () => {
  it('os lances só baixam, alternam de time, e o pivô não dá lance', async () => {
    const t = table()
    await t.play('a', 'begin')
    await expect(t.play('b', 'doubt')).rejects.toThrow('Ainda não tem lance')
    await expect(t.play('a', 'bid', { n: 4 })).rejects.toThrow('pivô')
    await expect(t.play('d', 'bid', { n: 4 })).rejects.toThrow('outro time')
    await t.play('b', 'bid', { n: 4 })
    await expect(t.play('d', 'bid', { n: 4 })).rejects.toThrow('menor')
    await t.play('d', 'bid', { n: 2 })
    expect(t.pub()).toMatchObject({ top: 2, turn: 0 })
    await t.play('e', 'doubt')
    expect(t.state.phase).toBe('leilaoClue')
    expect(t.pub().playing).toMatchObject({ side: 1, of: 2, clue: 1, pivotId: 'c' })
  })
  it('dois do mesmo time tocando juntos: vale o primeiro', async () => {
    const t = table()
    await t.play('a', 'begin')
    const { moment } = t.pub()
    await t.play('b', 'bid', { n: 4 })
    await t.play('e', 'bid', { n: 2, moment })
    expect(t.pub().bids).toHaveLength(1)
  })
  it('sem resposta: quem abre vai de 5, e o outro duvida', async () => {
    const t = table()
    await t.play('a', 'begin')
    expect(t.state.snap.turnExpiresAt).toBe(Date.now() + LEILAO_OPEN_SEC * 1000)
    await t.expire()
    expect(t.pub().top).toBe(5)
    await t.expire()
    expect(t.pub().playing).toMatchObject({ side: 0, of: 5 })
  })
  it('sem leilão: três dicas pra cada, alternando', async () => {
    const t = table({ leilaoStyle: 'direto' })
    await t.play('a', 'begin')
    expect(t.pub().playing).toMatchObject({ side: 0, of: 3 })
    t.ready()
    await t.play('b', 'hit')
    await t.play('a', 'next')
    expect(t.pub().playing).toMatchObject({ side: 1, of: 3 })
  })
})

describe('dicas', () => {
  async function clues() {
    const t = table()
    await t.play('a', 'begin')
    await t.play('b', 'bid', { n: 3 })
    await t.play('d', 'bid', { n: 2 })
    await t.play('b', 'doubt')
    return t
  }
  it('só marca depois da contagem, e só o time que joga', async () => {
    const t = await clues()
    await t.play('d', 'hit')
    expect(t.state.phase).toBe('leilaoClue')
    t.ready()
    await expect(t.play('b', 'hit')).rejects.toThrow('Quem marca')
    await expect(t.play('c', 'hit')).rejects.toThrow('pivô')
    const { moment } = t.pub()
    await t.play('d', 'miss')
    await t.play('d', 'miss', { moment })
    expect(t.pub().playing!.clue).toBe(2)
    await t.play('d', 'hit')
    expect(t.pub().history).toEqual([{ word: 'Alfa', side: 1, of: 2, hitAt: 2, won: 1, pivotId: 'c' }])
    expect(t.pub().scores).toEqual([0, 1])
  })
  it('acabaram as dicas, por toque ou por tempo: ponto do outro', async () => {
    const t = await clues()
    t.ready()
    await t.play('d', 'miss')
    await t.expire()
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().history[0]).toMatchObject({ hitAt: null, won: 0 })
  })
  it('o host corrige o ponto, e o pedido repetido não desfaz', async () => {
    const t = await clues()
    t.ready()
    await t.play('d', 'hit')
    await expect(t.play('b', 'fix', { won: 0 })).rejects.toThrow('host')
    await t.play('a', 'fix', { won: 0 })
    await t.play('a', 'fix', { won: 0 })
    expect(t.pub().history[0]).toMatchObject({ hitAt: null, won: 0 })
    await t.play('a', 'fix', { won: 1 })
    expect(t.pub().history[0]).toMatchObject({ hitAt: 2, won: 1 })
  })
})

describe('fim', () => {
  it('quem faz 4 ganha, mesmo com palavra sobrando', async () => {
    const t = table()
    await t.play('a', 'begin')
    for (const hit of [true, false, true, false]) { await t.word(hit); await t.play('a', 'next') }
    expect(t.state.phase).toBe('reveal')
    expect(t.state.result).toMatchObject({ winner: 'players', reason: '4 a 0', winnerPlayerIds: ['a', 'b', 'e'] })
    expect(t.pub().highlights).toEqual({ best: null, doubts: [['Beta', 'Delta'], []] })
  })
  it('sete palavras sempre têm vencedor', () => {
    const won = (list: number[]) => list.map((w) => ({ won: w }) as LeilaoResult)
    expect(isOver(won([0, 1, 0, 1, 0, 1]))).toBe(false)
    expect(isOver(won([0, 1, 0, 1, 0, 1, 1]))).toBe(true)
  })
})

describe('alguém sai', () => {
  it('sai o pivô no meio: entra outro, e as palavras que faltam mudam', async () => {
    const t = table()
    await t.play('a', 'begin')
    await t.word(true)
    await t.play('a', 'next')
    const { moment } = t.pub()
    await t.leave('a')
    expect(t.pub().teams[0]).toEqual({ pivotId: 'b', playerIds: ['b', 'e'] })
    expect(t.pub().moment).not.toBe(moment)
    expect(t.state.phase).toBe('leilaoBid')
    const { words } = await t.mine('e')
    expect(words![0]).toBe('Alfa')
    expect(words!.slice(1).some((w) => WORDS.includes(w))).toBe(false)
    expect(new Set(words).size).toBe(7)
    expect((await t.mine('b')).words).toBeNull()
  })
  it('time desfalcado recebe alguém do outro, e sem gente a partida acaba', async () => {
    const t = table()
    await t.play('a', 'begin')
    await t.leave('d')
    expect(t.pub().teams).toEqual([{ pivotId: 'a', playerIds: ['a', 'b'] }, { pivotId: 'c', playerIds: ['c', 'e'] }])
    expect((await t.mine('e')).words).toEqual(WORDS)
    await t.leave('e')
    expect(t.state.phase).toBe('reveal')
    expect(t.state.result).toMatchObject({ winner: 'none' })
  })
})
