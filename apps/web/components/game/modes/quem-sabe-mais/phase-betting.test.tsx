// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseBetting } from './phase-betting'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'betting',
    modeId: 'quem-sabe-mais',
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
      { id: 'p3', nick: 'Caio', color: '#333', isHost: false, connected: true },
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
    currentQuestionText: 'Quantos ossos tem o corpo humano adulto?',
    currentQuestionUnit: null,
    qsmRoundCount: 5,
    qsmCurrentRoundIndex: 4,
    qsmPlayerCoins: { p1: 10, p2: 5, p3: 0 },
    qsmAnsweredPlayerIds: [],
    qsmBettedPlayerIds: [],
    qsmRevealOrder: null,
    qsmRevealStep: 0,
    qsmCurrentRoundResult: null,
    qsmRoundHistory: [],
    ...overrides,
  }
}

describe('PhaseBetting', () => {
  it('mostra os jogadores disponíveis para apostar, incluindo eu mesmo', () => {
    render(
      <PhaseBetting
        game={makeGame()}
        currentPlayerId="p1"
        loading={false}
        onSend={vi.fn()}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getByText('Você')).toBeInTheDocument()
    expect(screen.getByText('Bia')).toBeInTheDocument()
    expect(screen.getByText('Caio')).toBeInTheDocument()
  })

  it('confirmar aposta chama onSend com o alvo e o valor escolhidos', async () => {
    const onSend = vi.fn()
    render(
      <PhaseBetting
        game={makeGame()}
        currentPlayerId="p1"
        loading={false}
        onSend={onSend}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByText('Bia'))
    await userEvent.click(screen.getByRole('button', { name: 'Tudo' }))
    await userEvent.click(screen.getByRole('button', { name: /Confirmar aposta em Bia/ }))
    expect(onSend).toHaveBeenCalledWith('p2', 10)
  })

  it('botão de confirmar fica desabilitado sem alvo escolhido', () => {
    render(
      <PhaseBetting
        game={makeGame()}
        currentPlayerId="p1"
        loading={false}
        onSend={vi.fn()}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: /Escolha em quem apostar/ })).toBeDisabled()
  })

  it('mostra estado de espera quando eu já apostei', () => {
    render(
      <PhaseBetting
        game={makeGame({ qsmBettedPlayerIds: ['p1'] })}
        currentPlayerId="p1"
        loading={false}
        onSend={vi.fn()}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getByText('Aposta travada!')).toBeInTheDocument()
    expect(screen.getByText('1 de 3 apostaram')).toBeInTheDocument()
  })

  it('host vê botão de pular pendentes na espera', async () => {
    const onSkipPending = vi.fn()
    render(
      <PhaseBetting
        game={makeGame({ qsmBettedPlayerIds: ['p1'] })}
        currentPlayerId="p1"
        loading={false}
        onSend={vi.fn()}
        isHost={true}
        onSkipPending={onSkipPending}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Pular quem faltou/ }))
    expect(onSkipPending).toHaveBeenCalledTimes(1)
  })

  it('mesa cheia mostra a unidade uma vez só, fora das cabeças', () => {
    const players = Array.from({ length: 12 }, (_, i) => ({ id: `p${i}`, nick: `J${i}`, color: '#111', isHost: i === 0, connected: true }))
    render(<PhaseBetting game={makeGame({ players, currentQuestionUnit: 'anos', qsmCurrentRoundGuesses: Object.fromEntries(players.map((p, i) => [p.id, 100 + i])) })} currentPlayerId="p0" loading={false} onSend={vi.fn()} isHost={false} onSkipPending={vi.fn()} />)
    expect(screen.getAllByText(/anos/)).toHaveLength(1)
    expect(screen.getByText('105')).toBeInTheDocument()
  })
})
