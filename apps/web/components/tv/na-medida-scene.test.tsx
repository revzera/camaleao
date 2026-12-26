// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import { simpleScreen } from '@/lib/game/tv-simple'
import { TvMedida } from './na-medida-scene'
import { medidaRoundMs } from './na-medida-timing'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', '<i>Bia</i>', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true, face: null }))
const ruler = { left: 'Dá vergonha', right: 'Dá orgulho', clue: '<b>Karaokê</b>' }
const medida = {
  moment: '1.0', round: 1, totalRounds: 3, medidorId: 'p0', activePlayerIds: players.map((p) => p.id), scores: { p0: 2, p1: 4, p2: 0 },
  skipped: null, ruler: null, confirmedIds: [], lastRound: null, highlights: null,
}
const lastRound = { medidorId: 'p0', ...ruler, target: 70, guesses: { p1: 71, p2: 5 }, points: { p1: 4, p2: 0 }, medidorPoints: 2 }
const result = { winnerPlayerIds: ['p1'], reason: '4 pontos' }
const gameOf = (phase: string, more = {}) => ({ id: 'g', modeId: 'na-medida', phase, players, turnExpiresAt: null, result: phase === 'reveal' ? result : null, medida: { ...medida, ...more } }) as unknown as GameState

function show(phase: string, more = {}, resumed = false) {
  const onSound = vi.fn()
  const { container } = render(<TvMedida game={gameOf(phase, more)} resumed={resumed} onSound={onSound} />)
  return { container, sounds: () => onSound.mock.calls.map((c) => c[0]) }
}

describe('cena da TV', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('pensando: os opostos já aparecem, o ponto não', () => {
    const { container } = show('medidaClue', { ruler: { ...ruler, clue: null } })
    expect(screen.getByText('Dá vergonha')).toBeInTheDocument()
    expect(container.querySelector('.med-band, .med-number')).toBeNull()
  })
  it('diz de onde vem o ponto do Medidor e junta quem acertou com muita gente', () => {
    const people = Array.from({ length: 12 }, (_, i) => ({ ...players[2], id: `p${i}`, nick: `Pessoa ${i}` }))
    const ids = people.slice(1).map((p) => p.id)
    const game = {
      ...gameOf('roundReveal'), players: people,
      medida: { ...medida, activePlayerIds: people.map((p) => p.id), scores: Object.fromEntries(people.map((p) => [p.id, 4])), lastRound: { ...lastRound, guesses: Object.fromEntries(ids.map((id) => [id, 70])), points: Object.fromEntries(ids.map((id) => [id, 4])), medidorPoints: 4 } },
    } as unknown as GameState
    const { container } = render(<TvMedida game={game} resumed onSound={vi.fn()} />)
    expect(screen.getByText('11 na mosca!')).toBeInTheDocument()
    expect(screen.getByText('Pessoa 0 leva a média de vocês: +4')).toBeInTheDocument()
    expect(container.querySelectorAll('.med-mark')).toHaveLength(1)
    // Todo mundo aparece: ninguém vira um "+8" com cara de ponto.
    expect(container.querySelectorAll('.med-who')).toHaveLength(11)
    expect(container.querySelector('.tvm-side')).toHaveClass('is-packed')
    expect(container.querySelectorAll('.tvm-hits .tv-medal')).toHaveLength(11)
  })
  it('marcando: mostra o exemplo e quem confirmou, sem alvo nem ponteiro', () => {
    const { container } = show('medidaGuess', { ruler, confirmedIds: ['p2'] })
    expect(screen.getByRole('heading', { name: '<b>Karaokê</b>' })).toBeInTheDocument()
    expect(screen.getByText('1 de 2 confirmaram')).toBeInTheDocument()
    expect(screen.getAllByTitle('Confirmou')).toHaveLength(1)
    expect(container.querySelector('.med-band, .med-mark')).toBeNull()
  })
  it('revela com suspense, e o placar só soma depois da tampa', async () => {
    const { container, sounds } = show('roundReveal', { lastRound })
    expect(container.querySelector('.tvm-gain')).toBeNull()
    // Com a tampa mexendo, o mostrador inteiro treme igual. Só no placar alguém crava.
    await act(async () => { await vi.advanceTimersByTimeAsync(700) })
    await act(async () => { await vi.advanceTimersByTimeAsync(450) })
    expect(container.querySelector('.med-dial.is-tense')).toBeInTheDocument()
    expect(container.querySelector('.is-bullseye, .is-far, .is-nailed-in, .burst')).toBeNull()
    // Crava e estoura antes; pontos e placar só depois.
    await act(async () => { await vi.advanceTimersByTimeAsync(1900) })
    await act(async () => { await vi.advanceTimersByTimeAsync(1300) })
    expect(container.querySelector('.med-dial.is-nailed-in .burst')).toBeInTheDocument()
    expect(container.querySelector('.tvm-gain, .med-gain, .tvm-verdict')).toBeNull()
    for (let i = 0; i < 6; i++) await act(async () => { await vi.advanceTimersByTimeAsync(2000) })
    expect(container.querySelectorAll('.tvm-gain')).toHaveLength(2)
    expect(container.querySelectorAll('.med-mark')).toHaveLength(2)
    expect(container.querySelector('.med-dial.is-nailed-in .burst')).toBeInTheDocument()
    expect(sounds()).toEqual(['aberto', 'suspense', 'aberto', 'crava', 'leva'])
  })
  it('ninguém chegou perto: os ponteiros desabam, sem estrela', async () => {
    const { container, sounds } = show('roundReveal', { lastRound: { ...lastRound, guesses: { p1: 5, p2: 20 }, points: { p1: 0, p2: 0 }, medidorPoints: 0 } })
    for (const ms of [700, 450, 1900, 1300]) await act(async () => { await vi.advanceTimersByTimeAsync(ms) })
    expect(container.querySelector('.med-dial.is-flopped')).toBeInTheDocument()
    expect(container.querySelector('.burst')).toBeNull()
    await act(async () => { await vi.advanceTimersByTimeAsync(1100) })
    expect(screen.getByText('Ana leva a média de vocês: 0')).toBeInTheDocument()
    expect(sounds()).toEqual(['aberto', 'suspense', 'aberto', 'queda', 'rasgou'])
  })
  it('TV recém-aberta: tudo pronto, sem som', () => {
    const { container, sounds } = show('roundReveal', { lastRound }, true)
    expect(container.querySelectorAll('.tvm-gain')).toHaveLength(2)
    expect(container.querySelector('.med-still')).toBeInTheDocument()
    expect(container.querySelector('.burst')).toBeNull()
    expect(sounds()).toEqual([])
    expect(show('reveal', {}, true).sounds()).toEqual([])
  })
})

describe('TV simples', () => {
  const simple = (phase: string, more = {}) => simpleScreen({
    room: { id: 'r', code: 'ABC234', modeId: 'na-medida', config: {}, players }, game: gameOf(phase, more), serverNow: 0,
  } as never, 'https://x.y')

  it('mostra a rodada e escapa o que as pessoas escrevem', () => {
    const { html } = simple('medidaGuess', { ruler, confirmedIds: ['p2'] })
    expect(html).toContain('1 de 2 confirmaram')
    expect(html).toContain('&lt;b&gt;Karaokê&lt;/b&gt;')
    expect(html).not.toMatch(/<b>Karaokê|<i>Bia/)
    expect(html).not.toMatch(/var\(--|\.webp|grid/)
  })
  it('revela antes de o celular mostrar, mesmo perguntando a cada 2,5 s', () => {
    const { html } = simple('roundReveal', { lastRound })
    const waits = [...html.matchAll(/data-(?:ate|depois)="(\d+)"/g)].map((m) => Number(m[1]))
    expect(waits).toHaveLength(2)
    expect(Math.max(...waits) + 2500).toBeLessThanOrEqual(medidaRoundMs(2))
  })
  it('cada rodada é uma tela nova', () => {
    expect(simple('medidaClue').key).not.toBe(simple('medidaClue', { moment: '2.0' }).key)
    expect(simple('reveal').html).toContain('&lt;i&gt;Bia&lt;/i&gt;')
  })
})
