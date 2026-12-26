// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import type { GameState } from '@/components/game/game-types'
import { ACT_STEPS } from '@/components/tv/top10-timing'
import { DoubtOnPhone } from './duvido'

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true }))
const said = { playerId: 'p0', nick: 'Ana', text: 'Avatar', order: 0, challenged: false, valid: null as boolean | null, challengedBy: null as string | null }
const state = (patch: Record<string, unknown> = {}) => ({
  id: 'g', phase: 'answering', modeId: 'top10-duvido', players, top10ListNumber: 1, currentTurnPlayerId: 'p1',
  livesByPlayer: { p0: 2, p1: 2, p2: 2 }, answers: [said], pendingAnswer: { playerId: 'p0', text: 'Avatar' }, ...patch,
}) as unknown as GameState
/** Caio duvidou da Ana e ela estava blefando. */
const doubted = state({ livesByPlayer: { p0: 1, p1: 2, p2: 2 }, answers: [{ ...said, challenged: true, valid: false, challengedBy: 'p2' }], pendingAnswer: null })
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

function show(meId: string, onTv: boolean) {
  const onSound = vi.fn()
  const el = (game: GameState) => <DoubtOnPhone game={game} meId={meId} onTv={onTv} onSound={onSound} />
  const { container, rerender } = render(el(state()))
  return { container, update: (g: GameState) => rerender(el(g)), sounds: () => onSound.mock.calls.map((c) => c[0]) }
}

describe('Duvido! no celular', () => {
  const vibrate = vi.fn()
  beforeEach(() => { vi.useFakeTimers(); vibrate.mockClear(); Object.assign(navigator, { vibrate }) })
  afterEach(() => { vi.useRealTimers() })

  it('sem TV conta o soco, o veredito e some; só treme o celular de quem perdeu', async () => {
    const { container, update, sounds } = show('p0', false)
    expect(container).toBeEmptyDOMElement()
    update(doubted)
    expect(container).toHaveTextContent('DUVIDO!')
    expect(container).toHaveTextContent('Caio duvida de você')
    expect(container).not.toHaveTextContent('Não valeu!')
    await wait(1500)
    expect(container).toHaveTextContent('Não valeu!')
    expect(container).toHaveTextContent('Vocêperdeu uma vida')
    await wait(2600)
    expect(container).toBeEmptyDOMElement()
    expect(sounds()).toEqual(['soco', 'rasgou', 'coracao'])
    expect(vibrate).toHaveBeenCalledTimes(1)
  })
  it('a resposta seguinte não fica tapada', () => {
    const { container, update } = show('p2', false)
    update(doubted)
    update({ ...doubted, answers: [...doubted.answers, { ...said, playerId: 'p1', text: 'Titanic', order: 1 }], pendingAnswer: { playerId: 'p1', text: 'Titanic' } } as unknown as GameState)
    expect(container).toBeEmptyDOMElement()
  })
  it('com TV, só quem perdeu vê o coração, e só depois do suspense dela', async () => {
    const [shout, tense] = ACT_STEPS.doubt
    const loser = show('p0', true)
    const other = show('p2', true)
    loser.update(doubted)
    other.update(doubted)
    await wait(shout)
    expect(loser.container).toBeEmptyDOMElement()
    await wait(tense)
    expect(loser.container.querySelector('.dv-heart')).toBeInTheDocument()
    expect(other.container).toBeEmptyDOMElement()
    expect(loser.sounds()).toEqual([])
  })
})
