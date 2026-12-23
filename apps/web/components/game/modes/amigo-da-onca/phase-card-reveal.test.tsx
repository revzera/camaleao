// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { PhaseCardReveal } from './phase-card-reveal'

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0 }))
const onca = {
  goal: 5, scores: { p0: 0, p1: 2, p2: 0 }, activePlayerIds: ['p0', 'p1', 'p2'], roundNumber: 1, ballot: '0',
  readerId: null, card: null, votedPlayerIds: [], revoteCandidates: null, lastRound: null, hasWinner: false,
}
const votes = { p0: 'p1', p1: 'p1', p2: 'p0' }

describe('PhaseCardReveal: som e animação andam juntos', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  function show(shares: Record<string, number>) {
    const onSound = vi.fn()
    const round = { cardId: 'x', text: 'Quem some?', theme: 'caos', votes, shares }
    render(<PhaseCardReveal onca={onca as never} round={round as never} players={players as never} isHost loading={false} onNext={vi.fn()} onSound={onSound} />)
    return () => onSound.mock.calls.map((c) => c[0])
  }
  const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

  it('suspense, carta entregue e um som por voto aberto', async () => {
    const sounds = show({ p1: 2 })
    expect(sounds()).toEqual(['suspense'])
    await wait(2000)
    expect(sounds()).toEqual(['suspense', 'leva'])
    await wait(1600)
    await wait(550)
    await wait(550)
    await wait(550)
    expect(sounds().slice(2)).toEqual(['aberto', 'aberto', 'aberto', 'aberto'])
    expect(screen.getByText('Próxima carta')).toBeInTheDocument()
  })

  it('empate final rasga a carta', async () => {
    const sounds = show({ p0: 1, p1: 1 })
    await wait(2000)
    expect(sounds()).toEqual(['suspense', 'rasgou'])
    expect(screen.getByText('Empate de novo: a carta rasgou, meia pra cada.')).toBeInTheDocument()
  })
})
