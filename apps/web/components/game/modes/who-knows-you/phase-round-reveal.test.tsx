// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseRoundReveal } from './phase-round-reveal'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'roundReveal',
    modeId: 'who-knows-you',
    turnOrder: [],
    currentTurnPlayerId: null,
    top10Title: null,
    currentClueQuestion: null,
    clueRoundQuestions: null,
    clues: [],
    voteCount: 0,
    votedPlayerIds: [],
    eligibleVoters: 0,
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
    teams: {
      'team-1': [{ playerId: 'p1', nick: 'Ana', color: '#111' }],
      'team-2': [{ playerId: 'p2', nick: 'Bia', color: '#222' }],
    },
    teamNames: null,
    teamScores: { 'team-1': 3, 'team-2': 1 },
    currentRound: 1,
    roundCount: 3,
    currentQuestion: null,
    answeredPlayerIds: [],
    revealOrder: ['team-1', 'team-2'],
    revealStep: 0,
    currentRoundResult: {
      questionId: 'q1',
      type: 'free',
      text: 'Qual sua comida favorita?',
      teamResults: [
        { teamId: 'team-1', questionText: 'Qual sua comida favorita?', matchCount: 1, pointsAwarded: 1, playerAnswers: [{ playerId: 'p1', nick: 'Ana', value: 'Pizza' }] },
        { teamId: 'team-2', questionText: 'Qual sua comida favorita?', matchCount: null, pointsAwarded: null, playerAnswers: null },
      ],
    },
    roundHistory: null,
    departedPlayerIds: [],
    ...overrides,
  }
}

describe('PhaseRoundReveal', () => {
  it('mostra time já revelado e time ainda oculto', () => {
    render(<PhaseRoundReveal game={makeGame()} isHost={true} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('Pizza')).toBeInTheDocument()
    expect(screen.getByText('Aguardando revelação...')).toBeInTheDocument()
  })

  it('host vê botão pra revelar o próximo time', async () => {
    const onAdvance = vi.fn()
    render(<PhaseRoundReveal game={makeGame()} isHost={true} onAdvance={onAdvance} loading={false} />)
    const btn = screen.getByRole('button', { name: /Revelar Time 1/ })
    await userEvent.click(btn)
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })

  it('não-host vê mensagem de espera', () => {
    render(<PhaseRoundReveal game={makeGame()} isHost={false} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('Esperando o host revelar')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('mostra "Ver placar final" quando é a última rodada e todos times revelados', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({ revealStep: 2, currentRound: 3, roundCount: 3 })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Ver placar final/ })).toBeInTheDocument()
  })

  it('mostra "Próxima rodada" quando todos times revelados mas não é a última rodada', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({ revealStep: 2, currentRound: 1, roundCount: 3 })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Próxima rodada/ })).toBeInTheDocument()
  })
})
