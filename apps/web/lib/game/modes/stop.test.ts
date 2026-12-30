// Regras do Stop em memória, sem banco.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ModeActionContext, ModePlayerLeftContext } from '../types'
import { EMPTY_MEMORY } from '../content/draw'
import { stopMode, type StopPrivate, type StopState } from './stop'
import { fitsLetter, scoreTheme, STOP_COLLECT_MS, STOP_INTRO_MS, STOP_THEMES, strikesNeeded, themesFrom } from './stop-rules'

type Snap = Record<string, unknown>
const THEMES = ['Nome', 'Comida', 'Lugar', 'Animal']

function table(config: Snap = {}, ids = ['a', 'b', 'c']) {
  const setup = stopMode.setup({ players: ids.map((id) => ({ id, isHost: id === ids[0] })), config: { stopThemes: THEMES, stopRounds: 3, ...config }, contentSource: 'library', roomConfig: {}, memory: EMPTY_MEMORY })
  if (Array.isArray(setup)) throw new Error('setup sem meta')
  const state = { snap: { ...setup.meta, stopLetters: ['M', 'C', 'P'] } as Snap, phase: 'stopReady', result: null as Snap | null }
  const ctx = (playerId: string, args: Snap = {}) => ({
    gameId: 'g', playerId, phase: state.phase, args, snap: state.snap,
    db: { game: { findUnique: async () => ({ room: { hostPlayerId: ids[0] } }) } },
    updateSnap: async (patch: Snap) => { state.snap = { ...state.snap, ...patch } },
    updatePhase: async (phase: string) => { state.phase = phase },
    finalizeReveal: async () => {
      state.result = stopMode.resolveOutcome({ assignments: [], votes: [], winRuleId: 'IMPOSTOR_VOTED_LOSES', config: state.snap }) as unknown as Snap
      state.phase = 'reveal'
    },
  }) as unknown as ModeActionContext
  const pub = () => stopMode.publicState!({ snap: state.snap, phase: state.phase, hostPlayerId: ids[0] }).stop as StopState
  const play = (id: string, move: string, args: Snap = {}) => stopMode.actions!.playStop(ctx(id, { move, moment: pub().moment, ...args }))
  const mine = (id: string) => stopMode.actions!.getMyStop(ctx(id)) as Promise<StopPrivate>
  const expire = () => stopMode.actions!.skipPendingAnswers(ctx(''))
  const leave = (id: string) => stopMode.onPlayerLeft!({ ...ctx(''), departedPlayerId: id } as unknown as ModePlayerLeftContext)
  const write = async () => { await play(ids[0], 'draw'); vi.advanceTimersByTime(STOP_INTRO_MS) }
  return { state, pub, play, mine, expire, leave, write }
}
const FULL = ['Maria', 'Milho', 'Manaus', 'Macaco']

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('contas', () => {
  it('a letra vale sem acento, e o artigo não atrapalha', () => {
    expect(fitsLetter('Água', 'A')).toBe(true)
    expect(fitsLetter('O Rei Leão', 'R')).toBe(true)
    expect(fitsLetter('O Rei Leão', 'O')).toBe(true)
    expect(fitsLetter('  ', 'A')).toBe(false)
    expect(fitsLetter('Banana', 'A')).toBe(false)
  })
  it('10 sozinha, 5 repetida, 0 fora; a contestada não estraga a repetida', () => {
    const base = { theme: 0, letter: 'M', people: ['a', 'b', 'c', 'd'], answers: { a: ['Milho'], b: ['o milho'], c: ['Banana'], d: ['Manga'] } }
    const points = (strikes = {}) => scoreTheme({ ...base, strikes }).map((r) => r.points)
    expect(points()).toEqual([5, 5, 0, 10])
    expect(points({ 0: { b: ['a', 'c'] } })).toEqual([10, 0, 0, 10])
    expect(points({ 0: { b: ['a'] } })).toEqual([5, 5, 0, 10])
    expect(points({ 0: { b: ['a', 'saiu'] } })).toEqual([5, 5, 0, 10])
  })
  it('derruba com mais da metade dos outros', () => {
    expect([2, 3, 4, 5, 6].map(strikesNeeded)).toEqual([1, 2, 2, 3, 3])
  })
  it('temas: limpa, tira repetido, completa e corta', () => {
    expect(themesFrom(undefined)).toEqual(STOP_THEMES.slice(0, 8))
    expect(themesFrom([' Coisa  azul ', 'coisa azul', 'Nome'])).toEqual(['Coisa azul', 'Nome', 'Comida', 'Lugar'])
    expect(themesFrom([...STOP_THEMES])).toHaveLength(10)
  })
})

describe('partida', () => {
  it('a letra só aparece depois do sorteio, e só o host sorteia', async () => {
    const t = table()
    expect(t.pub().letter).toBeNull()
    expect(JSON.stringify(t.pub())).not.toContain('"M"')
    await expect(t.play('b', 'draw')).rejects.toThrow('host')
    await t.play('a', 'draw')
    expect(t.state.phase).toBe('stopWrite')
    expect(t.pub().letter).toBe('M')
  })
  it('enquanto escrevem, a sala só sabe quantos cada um tem', async () => {
    const t = table()
    await t.write()
    await t.play('b', 'fill', { answers: ['Marcos', '', 'Madri'] })
    expect(t.pub().filled).toEqual({ a: 0, b: 2, c: 0 })
    expect(JSON.stringify(t.pub())).not.toContain('Marcos')
    expect(await t.mine('b')).toEqual({ answers: ['Marcos', '', 'Madri', ''] })
  })
  it('STOP só com tudo preenchido; depois, entram as respostas que faltavam', async () => {
    const t = table()
    await t.play('a', 'draw')
    await expect(t.play('b', 'stop', { answers: FULL })).rejects.toThrow('Calma')
    vi.advanceTimersByTime(STOP_INTRO_MS)
    await expect(t.play('b', 'stop', { answers: ['Maria', '', 'Manaus', 'Macaco'] })).rejects.toThrow('Preencha')
    await t.play('b', 'stop', { answers: FULL })
    expect(t.state.phase).toBe('stopCollect')
    expect(t.state.snap.turnExpiresAt).toBe(Date.now() + STOP_COLLECT_MS)
    // Dois STOP quase juntos: vale o primeiro, e o segundo entrega as respostas.
    await t.play('c', 'stop', { answers: ['Marina', 'Milho', 'Marte', 'Morcego'] })
    expect(t.pub().stoppedBy).toBe('b')
    await t.play('a', 'hand', { answers: ['Miguel'] })
    expect(t.state.phase).toBe('stopCheck')
    expect(t.pub().check!.rows.map((r) => [r.text, r.points])).toEqual([['Miguel', 10], ['Maria', 10], ['Marina', 10]])
  })
  it('quem já entregou não troca mais', async () => {
    const t = table()
    await t.write()
    await t.play('b', 'stop', { answers: FULL })
    await t.play('b', 'hand', { answers: ['Outro'] })
    expect((await t.mine('b')).answers).toEqual(FULL)
  })
  it('o tempo acaba: recolhe e segue com o que chegou', async () => {
    const t = table()
    await t.write()
    await t.play('b', 'hand', { answers: ['Marcos'] })
    await t.expire()
    expect([t.state.phase, t.pub().stoppedBy]).toEqual(['stopCollect', null])
    await t.expire()
    expect(t.state.phase).toBe('stopCheck')
    expect(t.pub().check!.rows[1].text).toBe('Marcos')
  })
  const checking = async () => {
    const t = table()
    await t.write()
    await t.play('b', 'stop', { answers: FULL })
    await t.play('a', 'hand', { answers: ['Mesa', 'Milho'] })
    await t.play('c', 'hand', { answers: ['Bola'] })
    return t
  }
  it('contestar: os outros julgam, e o pedido repetido não desfaz', async () => {
    const t = await checking()
    const rowA = () => t.pub().check!.rows[0]
    await expect(t.play('a', 'strike', { target: 'a', on: true })).rejects.toThrow('os outros')
    await expect(t.play('a', 'strike', { target: 'c', on: true })).rejects.toThrow('fora')
    await t.play('b', 'strike', { target: 'a', on: true })
    await t.play('b', 'strike', { target: 'a', on: true })
    expect([rowA().against, rowA().points]).toEqual([['b'], 10])
    await t.play('c', 'strike', { target: 'a', on: true })
    expect([rowA().out, rowA().points]).toEqual(['contestada', 0])
    await t.play('c', 'strike', { target: 'a', on: false })
    expect(rowA().points).toBe(10)
  })
  it('rascunho atrasado não toma o lugar da entrega', async () => {
    const t = table()
    await t.play('a', 'draw')
    t.state.snap = { ...t.state.snap, stopStartsAt: 0 }
    await t.play('a', 'stop', { answers: ['Maria', 'Milho', 'Manaus', 'Mico'] })
    await t.play('b', 'fill', { answers: ['Mar'] })
    await t.play('b', 'hand', { answers: ['Marcos'] })
    await t.play('b', 'fill', { answers: ['Mar'] })
    await t.play('c', 'hand', { answers: [] })
    expect(t.pub().check!.rows.map((r) => r.text)).toEqual(['Maria', 'Marcos', ''])
  })
  it('contestar vale pra todo mundo que escreveu a mesma palavra', async () => {
    const t = table({}, ['a', 'b', 'c', 'd', 'e'])
    await t.play('a', 'draw')
    t.state.snap = { ...t.state.snap, stopStartsAt: 0 }
    await t.play('a', 'stop', { answers: ['Maria', 'Milho', 'Manaus', 'Mico'] })
    for (const [id, name] of [['b', 'maria'], ['c', 'Marcos'], ['d', ''], ['e', '']]) await t.play(id, 'hand', { answers: [name] })
    await expect(t.play('b', 'strike', { target: 'a', on: true })).rejects.toThrow('mesma coisa')
    for (const id of ['c', 'd', 'e']) await t.play(id, 'strike', { target: 'a', on: true })
    expect(t.pub().check!.rows.map((r) => r.points)).toEqual([0, 0, 10, 0, 0])
    await t.play('e', 'strike', { target: 'b', on: false })
    expect(t.pub().check!.rows.map((r) => r.points)).toEqual([5, 5, 10, 0, 0])
  })
  it('passa tema a tema, soma e acumula; toque duplo do host não pula', async () => {
    const t = await checking()
    const moment = t.pub().moment
    await t.play('a', 'nextTheme', { moment })
    await t.play('a', 'nextTheme', { moment })
    expect(t.pub().check!.theme).toBe(1)
    for (let i = 0; i < 3; i++) await t.play('a', 'nextTheme')
    expect(t.state.phase).toBe('roundReveal')
    expect(t.pub().lastRound).toEqual({ letter: 'M', points: { a: 15, b: 35, c: 0 } })
    await t.play('a', 'next')
    expect([t.state.phase, t.pub().round, t.pub().letter]).toEqual(['stopReady', 2, null])
    expect(t.pub().scores).toEqual({ a: 15, b: 35, c: 0 })
    for (let r = 0; r < 2; r++) {
      await t.write()
      await t.expire(); await t.expire()
      for (let i = 0; i < 4; i++) await t.play('a', 'nextTheme')
      await t.play('a', 'next')
    }
    expect(t.state.phase).toBe('reveal')
    expect(t.state.result).toMatchObject({ winnerPlayerIds: ['b'], reason: '35 pontos' })
    expect(t.pub().highlights).toEqual({ fastest: { playerIds: ['b'], count: 1 }, bestRound: { playerId: 'b', letter: 'M', points: 35 } })
  })
  it('quem sai não trava a entrega, e com um só a partida acaba', async () => {
    const t = table()
    await t.write()
    await t.play('b', 'stop', { answers: FULL })
    await t.play('a', 'hand', { answers: [] })
    await t.leave('c')
    expect(t.state.phase).toBe('stopCheck')
    await t.leave('b')
    expect(t.state.phase).toBe('reveal')
  })
  it('entrega que chega tarde não vira erro', async () => {
    const t = await checking()
    await expect(t.play('c', 'fill', { moment: '1.0', answers: ['X'] })).resolves.toEqual({ phaseChanged: null })
  })
})
