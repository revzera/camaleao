// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import { ONE_LEFT } from '@/lib/game/modes/top10-reason'
import { nextAct } from './top10-acts'
import { fitSaid, TvTop10 } from './top10-scene'
import { ACT_STEPS, actMs, endingOf, listSteps, top10EndMs } from './top10-timing'

const [SHOUT, TENSE, VERDICT] = ACT_STEPS.doubt

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const answer = (order: number, playerId: string, text: string, valid: boolean | null = null, challengedBy: string | null = valid === null ? null : 'p2') =>
  ({ playerId, nick: playerId, text, order, challenged: valid !== null, valid, challengedBy })
const base = {
  id: 'g', phase: 'answering', modeId: 'top10-duvido', players, top10Title: 'filmes', top10ListNumber: 1, currentTurnPlayerId: 'p1',
  livesByPlayer: { p0: 2, p1: 2, p2: 1 }, answers: [answer(0, 'p0', 'Avatar')], pendingAnswer: { playerId: 'p0', text: 'Avatar' }, turnExpiresAt: null, result: null,
}
const state = (patch: Record<string, unknown> = {}) => ({ ...base, ...patch }) as unknown as GameState
const doubted = (valid: boolean, livesByPlayer: Record<string, number>) => state({ answers: [answer(0, 'p0', 'Avatar', valid)], pendingAnswer: null, livesByPlayer })

const targets = [{ rank: 1, id: 'a', names: ['Avatar'], value: null }, { rank: 2, id: 'b', names: ['Titanic'], value: null }]
const said = (order: number, playerId: string, text: string, matchedItem: string | null, valid: boolean, challengedBy: string | null = null) =>
  ({ playerId, nick: playerId, text, matchedItem, valid, challengedBy, order })
const finished = (log: ReturnType<typeof said>[], patch: Record<string, unknown> = {}) => state({
  phase: 'reveal', pendingAnswer: null, currentTurnPlayerId: null, livesByPlayer: { p0: 2, p1: 0, p2: 0 },
  answers: log.map((a) => answer(a.order, a.playerId, a.text, a.challengedBy ? a.valid : null)),
  result: { winner: 'players', reason: ONE_LEFT, winnerPlayerIds: ['p0'], top10Reveal: { title: 'filmes', valueLabel: null, targets, log } }, ...patch,
})

function show(game: GameState, resumed = false) {
  const onSound = vi.fn()
  const el = (g: GameState) => <TvTop10 game={g} resumed={resumed} onSound={onSound} />
  const { rerender, container } = render(el(game))
  return { update: (g: GameState) => rerender(el(g)), container, sounds: () => onSound.mock.calls.map((c) => c[0]) }
}
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('o que ganha a tela inteira', () => {
  it('duvidou de resposta certa: quem perdeu a vida foi quem duvidou', () => {
    expect(nextAct(base as never, doubted(true, { p0: 2, p1: 2, p2: 0 }))).toMatchObject({ kind: 'doubt', valid: true, challengerId: 'p2', loserId: 'p2' })
  })
  it('duvidou de blefe: perde quem respondeu', () => {
    expect(nextAct(base as never, doubted(false, { p0: 1, p1: 2, p2: 1 }))).toMatchObject({ valid: false, challengerId: 'p2', loserId: 'p0' })
  })
  it('estado sem quem duvidou não quebra, e a TV só não diz o nome', () => {
    const old = doubted(true, { p0: 2, p1: 2, p2: 0 })
    old.answers = old.answers.map((a) => ({ ...a, challengedBy: undefined }))
    expect(nextAct(base as never, old)).toMatchObject({ loserId: null, challengerId: null })
    const { update } = show(state())
    update(old)
    expect(screen.getByRole('alert')).toHaveTextContent('Duvidaram de Ana')
  })
  it('tempo esgotado, lista nova, e nada quando ninguém errou ou alguém saiu da sala', () => {
    expect(nextAct(base as never, state({ livesByPlayer: { p0: 2, p1: 1, p2: 1 } }))).toMatchObject({ kind: 'miss', loserId: 'p1' })
    expect(nextAct(base as never, state({ top10ListNumber: 2 }))).toMatchObject({ kind: 'newList' })
    expect(nextAct(base as never, state())).toBeNull()
    expect(nextAct(base as never, state({ players: players.slice(0, 2), livesByPlayer: { p0: 2, p1: 2, p2: 0 } }))).toBeNull()
  })
})

describe('Top 10 na TV', () => {
  it('a resposta que ninguém duvidou não ocupa lugar na lista', () => {
    const { container, sounds } = show(state({ answers: [answer(0, 'p2', 'Titanic'), answer(1, 'p0', 'Avatar')] }))
    expect(screen.getByText('Top 10 · 0 de 10 provadas')).toBeInTheDocument()
    expect(container.querySelectorAll('.t10-slots li')).toHaveLength(10)
    expect(container.querySelector('.t10-slots .is-open')).toBeNull()
    expect(container.querySelector('.t10-said')).toHaveTextContent('Titanic')
    expect(sounds()).toEqual(['carta'])
  })
  it('grito, suspense, veredito, e só depois a mesa com a vida a menos', async () => {
    const { update, container, sounds } = show(state(), true)
    update(doubted(true, { p0: 2, p1: 2, p2: 0 }))
    expect(screen.getByRole('alert')).toHaveTextContent('DUVIDO!')
    expect(screen.getByRole('alert')).toHaveTextContent('Caio duvida de Ana')
    // O soco sai de quem duvidou e acerta a carta de quem respondeu.
    expect(container.querySelector('.dv-punch')).toBeInTheDocument()
    expect(container.querySelector('.t10-hit')).toHaveTextContent('Avatar')
    await wait(SHOUT)
    expect(container.querySelectorAll('.dv-lamps i')).toHaveLength(10)
    expect(container.querySelector('.dv-lamps .is-on')).toBeNull()
    expect(screen.getByText('Caio duvida. Será que tá na lista?')).toBeInTheDocument()
    expect(container).not.toHaveTextContent('Tá na lista!')
    await wait(TENSE)
    expect(screen.getByRole('heading')).toHaveTextContent('Tá na lista!')
    expect(container.querySelectorAll('.dv-lamps .is-hit')).toHaveLength(1)
    expect(container.querySelector('.t10-loser .dv-heart')).toBeInTheDocument()
    expect(screen.getByText('Duvidou, errou e tá fora')).toBeInTheDocument()
    expect(container.querySelector('.t10-right')).toHaveTextContent('AnaFalou certo')
    await wait(VERDICT)
    expect(screen.getByText('Top 10 · 1 de 10 provadas')).toBeInTheDocument()
    expect(container.querySelector('.is-leaving')).toHaveTextContent('Caio')
    expect(sounds()).toEqual(['soco', 'suspense', 'leva', 'coracao'])
  })
  it('a resposta seguinte espera a revelação acabar', async () => {
    const { update, container } = show(state())
    const next = { ...doubted(false, { p0: 1, p1: 2, p2: 1 }) }
    update(next)
    await wait(1000)
    update({ ...next, answers: [...next.answers, answer(1, 'p1', 'Titanic')], pendingAnswer: { playerId: 'p1', text: 'Titanic' } } as GameState)
    expect(container).not.toHaveTextContent('Titanic')
    await wait(actMs('doubt') - 1000)
    expect(container.querySelector('.t10-card')).toHaveTextContent('Bia disseTitanic')
  })
  it('partida acabou no duvido: a TV larga a fila e vai direto pro lance final', async () => {
    const { update } = show(state())
    update(doubted(false, { p0: 1, p1: 1, p2: 0 }))
    await wait(2000)
    update(finished([said(0, 'p0', 'Avatar', 'a', false, 'p2'), said(1, 'p2', 'Shrek', null, false, 'p0')]))
    expect(screen.getByRole('alert')).toHaveTextContent('DUVIDO!')
    await wait(SHOUT)
    expect(screen.getByRole('heading')).toHaveTextContent('Shrek')
    await wait(TENSE)
    expect(screen.getByText(/fora da lista$/)).toBeInTheDocument()
  })
  it('a lista abre um por um e coroa quem ganhou', async () => {
    const { container, sounds } = show(finished([said(0, 'p0', 'Avatar', 'a', true, 'p1')]))
    for (const ms of ACT_STEPS.doubt) await wait(ms)
    const rows = () => [...container.querySelectorAll('.t10-list li')].map((li) => li.textContent)
    expect(rows()).toEqual(['1', '2'])
    const steps = listSteps(2)
    await wait(steps[0])
    expect(rows()).toEqual(['1', '2Titanic'])
    await wait(steps[1])
    // O A solto é a inicial, enquanto o rosto não carrega.
    expect(rows()).toEqual(['1AvatarAAna', '2Titanic'])
    expect(container).not.toHaveTextContent('Ana venceu!')
    await wait(steps[2])
    expect(screen.getByRole('heading')).toHaveTextContent('Ana venceu!')
    expect(screen.getByText('Só sobrou Ana')).toBeInTheDocument()
    expect(sounds()).toEqual(['soco', 'suspense', 'leva', 'coracao', 'aberto', 'aberto', 'coroa'])
  })
  it('TV que abriu no resultado mostra tudo, sem som', () => {
    const { container, sounds } = show(finished([said(0, 'p0', 'Avatar', 'a', true, 'p1')]), true)
    expect(container).toHaveTextContent('Ana venceu!')
    expect(container.querySelectorAll('.t10-list .is-open')).toHaveLength(2)
    expect(sounds()).toEqual([])
  })
  it('não repete um duvido que já passou quando o fim foi por tempo', () => {
    const before = doubted(true, { p0: 2, p1: 1, p2: 0 })
    const { update, container } = show(before)
    update(finished([said(0, 'p0', 'Avatar', 'a', true, 'p2')]))
    expect(container).toHaveTextContent('Não respondeu!')
    expect(container).not.toHaveTextContent('DUVIDO!')
  })
})

it('o celular espera pelo menos o tempo da TV', () => {
  const reveal = (log: ReturnType<typeof said>[]) => ({ title: 'x', valueLabel: null, targets, log })
  const doubt = reveal([said(0, 'p0', 'Avatar', 'a', true, 'p1')])
  expect(endingOf(doubt)).toBe('doubt')
  expect(endingOf(reveal([said(0, 'p0', 'Avatar', 'a', true)]))).toBe('miss')
  expect(endingOf(reveal([said(0, 'p0', 'Avatar', 'a', true, 'p1'), said(1, 'p1', 'Titanic', 'b', true)]))).toBe('complete')
  expect(top10EndMs(doubt)).toBeGreaterThan(actMs('doubt') + listSteps(2).reduce((a, b) => a + b, 0))
  expect(listSteps(10)).toHaveLength(11)
})

it('respostas já ditas: diminui a letra antes de esconder', () => {
  expect(fitSaid(['Avatar'])).toEqual({ font: 34, shown: 1 })
  expect(fitSaid(Array(9).fill('Avatar')).shown).toBe(9)
  const many = fitSaid(Array(40).fill('Vingadores: Ultimato'))
  expect(many.font).toBe(20)
  expect(many.shown).toBeGreaterThanOrEqual(6)
  expect(many.shown).toBeLessThan(40)
})
