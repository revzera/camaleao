// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseTeamAnswering } from './phase-team-answering'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'teamAnswering',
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
      'team-1': [
        { playerId: 'p1', nick: 'Ana', color: '#111' },
        { playerId: 'p2', nick: 'Bia', color: '#222' },
      ],
    },
    teamNames: null,
    teamScores: { 'team-1': 0 },
    currentRound: 2,
    roundCount: 3,
    currentQuestion: { id: 'q1', type: 'free', text: 'Qual sua comida favorita?', targetByTeam: null },
    answeredPlayerIds: [],
    revealOrder: null,
    revealStep: 0,
    currentRoundResult: null,
    roundHistory: null,
    departedPlayerIds: [],
    ...overrides,
  }
}

describe('PhaseTeamAnswering', () => {
  it('mostra a pergunta e envia resposta de texto livre', async () => {
    const onSend = vi.fn()
    render(
      <PhaseTeamAnswering
        game={makeGame()}
        currentPlayerId="p1"
        teamAnswerInput="Pizza"
        setTeamAnswerInput={vi.fn()}
        onSend={onSend}
        loading={false}
        sessionMode="online"
        isHost={false}
        onSkipPending={vi.fn()}
        onRenameTeam={vi.fn()}
      />,
    )
    expect(screen.getByText('Qual sua comida favorita?')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar resposta' }))
    expect(onSend).toHaveBeenCalledWith('Pizza')
  })

  it('pergunta tipo player mostra botões de colegas de time (excluindo já removidos)', async () => {
    const onSend = vi.fn()
    render(
      <PhaseTeamAnswering
        game={makeGame({ currentQuestion: { id: 'q2', type: 'player', text: 'Quem cozinha melhor?', targetByTeam: null } })}
        currentPlayerId="p1"
        teamAnswerInput=""
        setTeamAnswerInput={vi.fn()}
        onSend={onSend}
        loading={false}
        sessionMode="online"
        isHost={false}
        onSkipPending={vi.fn()}
        onRenameTeam={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /pra Bia$/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar Bia' }))
    expect(onSend).toHaveBeenCalledWith('p2')
  })

  it('mostra tela de espera quando já respondeu, com progresso do time', () => {
    render(
      <PhaseTeamAnswering
        game={makeGame({ answeredPlayerIds: ['p1'] })}
        currentPlayerId="p1"
        teamAnswerInput=""
        setTeamAnswerInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        sessionMode="online"
        isHost={false}
        onSkipPending={vi.fn()}
        onRenameTeam={vi.fn()}
      />,
    )
    expect(screen.getByText('Resposta enviada!')).toBeInTheDocument()
    expect(screen.getByText('1 de 2 responderam')).toBeInTheDocument()
  })

  it('host vê botão pra pular AFK quando há pendentes', async () => {
    const onSkipPending = vi.fn()
    render(
      <PhaseTeamAnswering
        game={makeGame({ answeredPlayerIds: ['p1'] })}
        currentPlayerId="p1"
        teamAnswerInput=""
        setTeamAnswerInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        sessionMode="online"
        isHost={true}
        onSkipPending={onSkipPending}
        onRenameTeam={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Pular quem não respondeu/ }))
    expect(onSkipPending).toHaveBeenCalledTimes(1)
  })

  it('primeira rodada mostra intro do time; botão avança pra tela de resposta', async () => {
    render(
      <PhaseTeamAnswering
        game={makeGame({ currentRound: 1 })}
        currentPlayerId="p1"
        teamAnswerInput=""
        setTeamAnswerInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        sessionMode="online"
        isHost={false}
        onSkipPending={vi.fn()}
        onRenameTeam={vi.fn()}
      />,
    )
    expect(screen.getByText('Seu time')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Beleza, vamos lá!' }))
    expect(screen.getByText('Qual sua comida favorita?')).toBeInTheDocument()
  })

  it('Enter no campo de texto dispara onSend com o valor do input', () => {
    const onSend = vi.fn()
    render(
      <PhaseTeamAnswering
        game={makeGame()}
        currentPlayerId="p1"
        teamAnswerInput="Sushi"
        setTeamAnswerInput={vi.fn()}
        onSend={onSend}
        loading={false}
        sessionMode="online"
        isHost={false}
        onSkipPending={vi.fn()}
        onRenameTeam={vi.fn()}
      />,
    )
    fireEvent.keyDown(screen.getByPlaceholderText('Sua resposta...'), { key: 'Enter' })
    expect(onSend).toHaveBeenCalledWith('Sushi')
  })
})
