// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WhoKnowsYouRevealView } from './reveal-view'
import type { GameState } from '@/components/game/game-types'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const teams: GameState['teams'] = {
  'team-1': [{ playerId: 'p1', nick: 'Ana', color: '#111' }],
  'team-2': [{ playerId: 'p2', nick: 'Bia', color: '#222' }],
}

function baseResult(overrides: Partial<NonNullable<GameState['result']>> = {}): NonNullable<GameState['result']> {
  return {
    winner: 'team-1',
    impostorIds: [],
    eliminatedId: null,
    reason: '',
    winnerTeamId: 'team-1',
    teamScores: { 'team-1': 5, 'team-2': 2 },
    ...overrides,
  }
}

describe('WhoKnowsYouRevealView', () => {
  it('mostra o time vencedor e indica que o próprio time venceu', () => {
    render(
      <WhoKnowsYouRevealView
        result={baseResult()}
        teams={teams}
        teamNames={null}
        roundHistory={null}
        currentPlayerId="p1"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Time 1 venceu!')).toBeInTheDocument()
    expect(screen.getByText(/Seu time venceu!/)).toBeInTheDocument()
  })

  it('indica quando o próprio time perdeu', () => {
    render(
      <WhoKnowsYouRevealView
        result={baseResult()}
        teams={teams}
        teamNames={null}
        roundHistory={null}
        currentPlayerId="p2"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Seu time não levou dessa vez')).toBeInTheDocument()
  })

  it('mostra empate quando winner é "draw"', () => {
    render(
      <WhoKnowsYouRevealView
        result={baseResult({ winner: 'draw' })}
        teams={teams}
        teamNames={null}
        roundHistory={null}
        currentPlayerId="p1"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Empate!')).toBeInTheDocument()
    expect(screen.getByText('Seu time empatou')).toBeInTheDocument()
  })

  it('mostra o histórico de rodadas quando presente', () => {
    render(
      <WhoKnowsYouRevealView
        result={baseResult()}
        teams={teams}
        teamNames={null}
        roundHistory={[
          {
            questionId: 'q1',
            type: 'free',
            text: 'Comida favorita?',
            teamResults: [
              { teamId: 'team-1', questionText: 'Comida favorita?', matchCount: 1, pointsAwarded: 1, playerAnswers: [{ playerId: 'p1', nick: 'Ana', value: 'Pizza' }] },
            ],
          },
        ]}
        currentPlayerId="p1"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Como cada um respondeu')).toBeInTheDocument()
    expect(screen.getByText('Pizza')).toBeInTheDocument()
  })

  it('só o host vê o botão de voltar pro lobby, e ele chama onReset', async () => {
    const onReset = vi.fn()
    const { rerender } = render(
      <WhoKnowsYouRevealView
        result={baseResult()}
        teams={teams}
        teamNames={null}
        roundHistory={null}
        currentPlayerId="p1"
        isHost={false}
        onReset={onReset}
        loading={false}
      />,
    )
    expect(screen.queryByRole('button', { name: /Voltar pro lobby/ })).not.toBeInTheDocument()

    rerender(
      <WhoKnowsYouRevealView
        result={baseResult()}
        teams={teams}
        teamNames={null}
        roundHistory={null}
        currentPlayerId="p1"
        isHost={true}
        onReset={onReset}
        loading={false}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Voltar pro lobby/ }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })
})
