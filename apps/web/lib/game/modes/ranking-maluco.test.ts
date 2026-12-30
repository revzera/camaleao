// Regras do modo em memória, sem banco. O caminho completo (engine + Postgres
// + rotas) está em ranking-maluco-engine.test.ts.
import { describe, it, expect } from 'vitest'
import type { ModeActionContext, ModePlayerLeftContext } from '../types'
import { EMPTY_MEMORY } from '../content/draw'
import { rankingMalucoMode, type RankPrivate, type RankState } from './ranking-maluco'
import { askAbout, FULL_POINTS, hitsOf, isOrder, pickItems, rankPoints, writesOn } from './ranking-maluco-rules'

const IDS = ['a', 'b', 'c', 'd']
type Snap = Record<string, unknown>

function table(config: Snap = { rankLength: 'uma', rankStyle: 'prontas' }, ids = IDS, roomConfig: Snap = {}) {
  const host = ids[0]
  const setup = rankingMalucoMode.setup({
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
  const turns = [state.snap.rankOwnerId as string, ...(state.snap.rankQueue as string[])]
  const turn = ids.indexOf(turns[0])
  const straight = turns.map((id) => ids[(ids.indexOf(id) - turn + ids.length) % ids.length])
  state.snap = { ...state.snap, rankOwnerId: straight[0], rankQueue: straight.slice(1) }

  const ctx = (playerId: string, args: Snap = {}) => ({
    gameId: 'g', playerId, phase: state.phase, args, snap: state.snap,
    db: { game: { findUnique: async () => ({ room: { hostPlayerId: host } }) } },
    updateSnap: async (patch: Snap) => { state.snap = { ...state.snap, ...patch } },
    updateRoomConfig: async (patch: Snap) => { state.room = { ...state.room, ...patch } },
    drawMemory: async () => EMPTY_MEMORY,
    updatePhase: async (phase: string) => { state.phase = phase },
    finalizeReveal: async () => {
      const result = rankingMalucoMode.resolveOutcome({ assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: state.snap })
      state.phase = 'reveal'
      state.result = result as unknown as Snap
      return result
    },
  }) as unknown as ModeActionContext
  const pub = () => rankingMalucoMode.publicState!({ snap: state.snap, phase: state.phase, hostPlayerId: host }).rank as RankState
  const play = (playerId: string, move: string, args: Snap = {}) =>
    rankingMalucoMode.actions!.playRank(ctx(playerId, { move, moment: pub().moment, ...args })) as Promise<{ phaseChanged: string | null }>
  const mine = (playerId: string) => rankingMalucoMode.actions!.getMyRank(ctx(playerId)) as Promise<RankPrivate>
  const leave = (id: string) => rankingMalucoMode.onPlayerLeft!({ ...ctx(''), departedPlayerId: id } as unknown as ModePlayerLeftContext)
  const order = (playerId: string, list = [0, 1, 2, 3, 4]) => play(playerId, 'order', { order: list })
  return { state, pub, play, mine, order, leave, host }
}

const RIGHT = [0, 1, 2, 3, 4]

describe('ranking-maluco: contas', () => {
  it('1 por posição certa, 7 pelas cinco', () => {
    expect(rankPoints(RIGHT, RIGHT)).toBe(FULL_POINTS)
    expect(rankPoints(RIGHT, [1, 0, 2, 3, 4])).toBe(3)
    expect(rankPoints(RIGHT, [1, 2, 3, 4, 0])).toBe(0)
    expect(hitsOf(RIGHT, [0, 2, 1, 3, 4])).toEqual([true, false, false, true, true])
  })
  it('ordem tem que usar cada coisa uma vez', () => {
    expect(isOrder([4, 3, 2, 1, 0])).toBe(true)
    for (const bad of [[0, 1, 2, 3], [0, 0, 1, 2, 3], [0, 1, 2, 3, 5], ['0', 1, 2, 3, 4], null]) expect(isOrder(bad)).toBe(false)
  })
  it('as escritas entram primeiro, sem repetir, e as prontas completam', () => {
    const items = pickItems({ a: 'Pizza', b: 'pizza!', c: '🔥' }, ['Pizza', 'Fila', 'Chuva', 'Sono', 'Boleto'])
    expect(items).toHaveLength(5)
    expect(items.filter((i) => i.authorId)).toHaveLength(2)
    expect(items.map((i) => i.text)).toContain('🔥')
    const many = pickItems(Object.fromEntries('abcdefgh'.split('').map((c) => [c, `coisa ${c}`])), ['x'])
    expect(many).toHaveLength(5)
    expect(many.every((i) => i.authorId)).toBe(true)
  })
  it('apelido com símbolo entra como está', () => {
    expect(askAbout('O que {nome} não perdoa?', "$& $'")).toBe("O que $& $' não perdoa?")
    expect(askAbout('O que {nome} não perdoa?', null)).toBe('O que você não perdoa?')
  })
  it('no misturado, escreve rodada sim, rodada não', () => {
    expect([1, 2, 3, 4].map((n) => writesOn('misto', n))).toEqual([false, true, false, true])
    expect(writesOn('prontas', 2)).toBe(false)
    expect(writesOn('escritas', 1)).toBe(true)
  })
})

describe('ranking-maluco: rodada', () => {
  it('fecha sozinha quando todos mandam, e o dono leva a média', async () => {
    const t = table()
    await t.order('b')
    await t.order('c', [1, 0, 2, 3, 4])
    await t.order('a')
    expect(t.state.phase).toBe('rankOrder')
    expect((await t.order('d', [1, 2, 3, 4, 0])).phaseChanged).toBe('roundReveal')
    expect(t.pub().scores).toEqual({ a: 3, b: 7, c: 3, d: 0 })
    expect(t.pub().lastRound).toMatchObject({ ownerId: 'a', right: RIGHT, ownerPoints: 3 })
  })
  it('dá pra mudar até fechar', async () => {
    const t = table()
    await t.order('b', [4, 3, 2, 1, 0])
    await t.order('b')
    for (const id of ['a', 'c', 'd']) await t.order(id)
    expect(t.pub().lastRound!.guesses.b).toEqual(RIGHT)
    await expect(t.order('b')).rejects.toThrow('já fechou')
  })
  it('nada secreto sai no estado da sala', async () => {
    const t = table({ rankLength: 'uma', rankStyle: 'escritas' })
    await t.play('b', 'write', { text: 'Pizza fria' })
    expect(JSON.stringify(t.pub())).not.toContain('Pizza fria')
    expect(t.pub().sentIds).toEqual(['b'])
    for (const id of ['c', 'd']) await t.play(id, 'write', { text: `Coisa ${id}` })
    expect(t.state.phase).toBe('rankOrder')
    expect(t.pub().items).toContain('Pizza fria')
    await t.order('a', [4, 3, 2, 1, 0])
    const open = JSON.stringify(t.pub())
    expect(open).not.toContain('authorId')
    expect(open).not.toContain('4,3,2,1,0')
    expect(t.pub().lastRound).toBeNull()
    expect(await t.mine('b')).toEqual({ text: 'Pizza fria', order: null })
    expect((await t.mine('a')).order).toEqual([4, 3, 2, 1, 0])
  })
  it('quem está na berlinda não escreve; texto vazio ou comprido não entra', async () => {
    const t = table({ rankStyle: 'escritas' })
    await expect(t.play('a', 'write', { text: 'x' })).rejects.toThrow('a galera')
    await expect(t.play('b', 'write', { text: '   ' })).rejects.toThrow('Escreva')
    await expect(t.play('b', 'write', { text: 'x'.repeat(37) })).rejects.toThrow('36')
    await expect(t.order('b')).rejects.toThrow()
  })
  it('toque atrasado ou repetido não vale de novo', async () => {
    const t = table()
    for (const id of IDS) await t.order(id)
    const { moment, scores } = t.pub()
    await t.play('a', 'next')
    expect(t.pub().round).toBe(2)
    expect((await t.play('a', 'next', { moment })).phaseChanged).toBeNull()
    await expect(t.play('b', 'order', { moment, order: RIGHT })).rejects.toThrow('já passou')
    expect(t.pub().scores).toEqual(scores)
  })
  it('joga até o fim, cada um na berlinda uma vez', async () => {
    const t = table()
    const owners: string[] = []
    while (t.state.phase !== 'reveal') {
      owners.push(t.pub().ownerId)
      for (const id of IDS) await t.order(id, id === 'b' || id === t.pub().ownerId ? RIGHT : [1, 2, 3, 4, 0])
      await t.play('a', 'next')
    }
    expect(owners).toEqual(IDS)
    expect(t.state.result).toMatchObject({ winner: 'players', winnerPlayerIds: ['b'] })
    expect(t.pub().highlights!.knowsAll).toEqual({ playerIds: ['b'], count: 15 })
    // Bia cravou os outros três e ninguém cravou ela: três empatados não têm destaque.
    expect(t.pub().highlights!.openBook).toBeNull()
  })
  it('ninguém acertou nada: ninguém ganha', async () => {
    const t = table({ rankLength: 'uma', rankStyle: 'prontas' }, ['a', 'b', 'c'])
    while (t.state.phase !== 'reveal') {
      for (const id of ['a', 'b', 'c']) await t.order(id, id === t.pub().ownerId ? RIGHT : [1, 2, 3, 4, 0])
      await t.play('a', 'next')
    }
    expect(t.state.result!.winner).toBe('none')
  })
})

describe('ranking-maluco: host e quem sai', () => {
  it('só o host fecha ou passa, e fechar precisa da ordem certa', async () => {
    const t = table()
    await expect(t.play('b', 'close')).rejects.toThrow('host')
    await expect(t.play('a', 'close')).rejects.toThrow('berlinda')
    await t.order('a')
    expect((await t.play('a', 'close')).phaseChanged).toBe('roundReveal')
    expect(t.pub().lastRound!.ownerPoints).toBe(0)
    await t.play('a', 'next')
    await t.play('a', 'skip')
    expect(t.pub()).toMatchObject({ round: 3, ownerId: 'c', skipped: 'passou' })
  })
  it('fechar a escrita completa com as prontas', async () => {
    const t = table({ rankStyle: 'escritas' })
    await t.play('a', 'closeWriting')
    expect(t.state.phase).toBe('rankOrder')
    expect(t.pub().items).toHaveLength(5)
  })
  it('dono sai antes: passa a vez. Depois: a rodada vale, sem ponto pra ele', async () => {
    const t = table()
    await t.order('b')
    await t.leave('a')
    expect(t.pub()).toMatchObject({ round: 2, ownerId: 'b', skipped: 'saiu', sentIds: [] })
    const u = table()
    await u.order('a')
    await u.leave('a')
    expect(u.state.phase).toBe('rankOrder')
    for (const id of ['b', 'c', 'd']) await u.order(id)
    expect(u.pub().lastRound).toMatchObject({ ownerPoints: null, points: { b: 7, c: 7, d: 7 } })
  })
  it('se só faltava quem saiu, a fase fecha; com menos de 3, acaba', async () => {
    const t = table()
    for (const id of ['a', 'b', 'c']) await t.order(id)
    await t.leave('d')
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().lastRound!.guesses).not.toHaveProperty('d')
    await t.leave('c')
    expect(t.state.phase).toBe('reveal')
    const w = table({ rankStyle: 'escritas' })
    await w.play('b', 'write', { text: 'x' })
    await w.play('c', 'write', { text: 'y' })
    await w.leave('d')
    expect(w.state.phase).toBe('rankOrder')
  })
})
