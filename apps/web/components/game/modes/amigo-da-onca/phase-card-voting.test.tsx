// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseCardVoting } from './phase-card-voting'

const players = ['Ana', 'Bia', 'Caio'].map((nick, i) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0 }))
const onca = {
  goal: 5, scores: { p0: 0, p1: 0, p2: 0 }, activePlayerIds: ['p0', 'p1', 'p2'], roundNumber: 1, ballot: '0',
  readerId: 'p1', card: null, votedPlayerIds: [], revoteCandidates: null, lastRound: null, hasWinner: false,
}
const onSound = vi.fn()
const show = (me: string, onVote = vi.fn().mockResolvedValue(true)) => {
  render(<PhaseCardVoting gameId="g" onca={onca} players={players as never} expiresAt={null}
    currentPlayerId={me} isHost={false} loading={false} onVote={onVote} onClose={vi.fn()} onSound={onSound} />)
  return onVote
}

describe('PhaseCardVoting com leitor', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ ok: true, json: async () => ({ vote: null, card: { text: 'Quem some?', theme: 'caos' } }) })
    vi.stubGlobal('fetch', fetchMock)
  })

  it('o leitor vê a carta e já pode votar, sem botão no meio', async () => {
    const onVote = show('p1')
    expect(await screen.findByRole('heading', { name: 'Quem some?' })).toBeInTheDocument()
    await userEvent.click(screen.getByText('Caio'))
    expect(onVote).toHaveBeenCalledWith('p2', '0')
  })

  it('os outros sabem quem lê, já podem votar e nem pedem a carta', async () => {
    onSound.mockClear()
    const onVote = show('p0')
    expect(onSound.mock.calls).toEqual([['carta']])
    expect(screen.getByText('Bia lê a carta em voz alta')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
    await userEvent.click(screen.getByText('Caio'))
    expect(onVote).toHaveBeenCalledWith('p2', '0')
  })
})
