// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PhaseVoting } from './phase-voting'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'voting',
    modeId: 'word-hint',
    turnOrder: [],
    currentTurnPlayerId: null,
    top10Title: null,
    currentClueQuestion: null,
    clueRoundQuestions: null,
    clues: [],
    voteCount: 0,
    votedPlayerIds: [],
    eligibleVoters: 2,
    votingExpiresAt: null,
    turnExpiresAt: null,
    answerTimeSec: null,
    livesByPlayer: null,
    pendingAnswer: null,
    answers: [],
    result: null,
    players: [
      { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
      { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
    ],
    teams: null,
    teamNames: null,
    teamScores: null,
    currentRound: null,
    roundCount: null,
    currentQuestion: null,
    answeredPlayerIds: [],
    revealOrder: null,
    revealStep: 0,
    currentRoundResult: null,
    roundHistory: null,
    departedPlayerIds: [],
    ...overrides,
  }
}

describe('PhaseVoting', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renderiza os jogadores votáveis, excluindo a si mesmo', () => {
    render(
      <PhaseVoting
        game={makeGame()}
        currentPlayerId="p1"
        votedFor={null}
        loading={false}
        onVote={vi.fn()}
        isHost={true}
        onForce={vi.fn()}
      />,
    )
    expect(screen.getByText('Bia')).toBeInTheDocument()
    expect(screen.queryByText('Ana')).not.toBeInTheDocument()
  })

  it('clicar num jogador chama onVote com o id certo', () => {
    const onVote = vi.fn()
    render(
      <PhaseVoting
        game={makeGame()}
        currentPlayerId="p1"
        votedFor={null}
        loading={false}
        onVote={onVote}
        isHost={true}
        onForce={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByText('Bia'))
    expect(onVote).toHaveBeenCalledWith('p2')
  })

  it('mostra progresso de votos e mensagem quando todos votaram', () => {
    render(
      <PhaseVoting
        game={makeGame({ voteCount: 2, votedPlayerIds: ['p1', 'p2'] })}
        currentPlayerId="p1"
        votedFor="p2"
        loading={false}
        onVote={vi.fn()}
        isHost={false}
        onForce={vi.fn()}
      />,
    )
    expect(screen.getByText('2 de 2 votaram')).toBeInTheDocument()
    expect(screen.getByText(/Todos votaram!/)).toBeInTheDocument()
  })

  it('dispara onForce automaticamente para o host após o countdown de encerramento (todos votaram)', () => {
    vi.useFakeTimers()
    const onForce = vi.fn()
    render(
      <PhaseVoting
        game={makeGame({ voteCount: 2, votedPlayerIds: ['p1', 'p2'] })}
        currentPlayerId="p1"
        votedFor="p2"
        loading={false}
        onVote={vi.fn()}
        isHost={true}
        onForce={onForce}
      />,
    )
    expect(onForce).not.toHaveBeenCalled()
    vi.advanceTimersByTime(5000)
    expect(onForce).toHaveBeenCalledTimes(1)
  })
})
