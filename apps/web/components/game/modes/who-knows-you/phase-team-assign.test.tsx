// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseTeamAssign } from './phase-team-assign'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'teamAssign',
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

describe('PhaseTeamAssign', () => {
  it('mostra os times sorteados com seus membros', () => {
    render(<PhaseTeamAssign game={makeGame()} currentPlayerId="p1" isHost={true} loading={false} onSwitchTeam={vi.fn()} onConfirm={vi.fn()} />)
    expect(screen.getByText('Ana')).toBeInTheDocument()
    expect(screen.getByText('Bia')).toBeInTheDocument()
    expect(screen.getByText('Você está aqui')).toBeInTheDocument()
  })

  it('permite trocar de time', async () => {
    const onSwitchTeam = vi.fn()
    render(<PhaseTeamAssign game={makeGame()} currentPlayerId="p1" isHost={false} loading={false} onSwitchTeam={onSwitchTeam} onConfirm={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: /Entrar nesse time/ }))
    expect(onSwitchTeam).toHaveBeenCalledWith('team-2')
  })

  it('host vê o botão de começar partida, não-host vê mensagem de espera', () => {
    const { rerender } = render(
      <PhaseTeamAssign game={makeGame()} currentPlayerId="p1" isHost={true} loading={false} onSwitchTeam={vi.fn()} onConfirm={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: /Começar a partida/ })).toBeInTheDocument()

    rerender(
      <PhaseTeamAssign game={makeGame()} currentPlayerId="p1" isHost={false} loading={false} onSwitchTeam={vi.fn()} onConfirm={vi.fn()} />,
    )
    expect(screen.queryByRole('button', { name: /Começar a partida/ })).not.toBeInTheDocument()
    expect(screen.getByText('Esperando o host começar')).toBeInTheDocument()
  })

  it('chama onConfirm ao clicar em Começar a partida', async () => {
    const onConfirm = vi.fn()
    render(<PhaseTeamAssign game={makeGame()} currentPlayerId="p1" isHost={true} loading={false} onSwitchTeam={vi.fn()} onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole('button', { name: /Começar a partida/ }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('mostra mensagem de time vazio quando não há membros', () => {
    render(
      <PhaseTeamAssign
        game={makeGame({ teams: { 'team-1': [], 'team-2': [{ playerId: 'p2', nick: 'Bia', color: '#222' }] } })}
        currentPlayerId="p1"
        isHost={true}
        loading={false}
        onSwitchTeam={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )
    expect(screen.getByText('Ninguém aqui ainda')).toBeInTheDocument()
  })
})
