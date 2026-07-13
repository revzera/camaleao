// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseGuessing } from './phase-guessing'
import type { GameState } from '@/components/game/game-types'

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'answering',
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
    currentQuestionText: 'Qual a altura do Cristiano Ronaldo, em cm?',
    currentQuestionUnit: 'cm',
    qsmRoundCount: 5,
    qsmCurrentRoundIndex: 1,
    qsmPlayerCoins: { p1: 3, p2: 5, p3: 0 },
    qsmAnsweredPlayerIds: [],
    qsmBettedPlayerIds: [],
    qsmRevealOrder: null,
    qsmRevealStep: 0,
    qsmCurrentRoundResult: null,
    qsmRoundHistory: [],
    ...overrides,
  }
}

describe('PhaseGuessing', () => {
  it('mostra a pergunta e a unidade', () => {
    render(
      <PhaseGuessing
        game={makeGame()}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getByText('Qual a altura do Cristiano Ronaldo, em cm?')).toBeInTheDocument()
    expect(screen.getByText('cm')).toBeInTheDocument()
  })

  it('envia o palpite convertido em número ao clicar em travar', async () => {
    const onSend = vi.fn()
    render(
      <PhaseGuessing
        game={makeGame()}
        currentPlayerId="p1"
        guessInput="180"
        setGuessInput={vi.fn()}
        onSend={onSend}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Travar palpite/ }))
    expect(onSend).toHaveBeenCalledWith(180)
  })

  it('desabilita o botão de envio quando o palpite está vazio', () => {
    render(
      <PhaseGuessing
        game={makeGame()}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: /Travar palpite/ })).toBeDisabled()
  })

  it('mostra estado de espera quando eu já respondi', () => {
    render(
      <PhaseGuessing
        game={makeGame({ qsmAnsweredPlayerIds: ['p1'] })}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getByText('Palpite travado!')).toBeInTheDocument()
    expect(screen.getByText('1 de 3 responderam')).toBeInTheDocument()
  })

  it('host vê botão de pular pendentes quando alguém não respondeu', async () => {
    const onSkipPending = vi.fn()
    render(
      <PhaseGuessing
        game={makeGame({ qsmAnsweredPlayerIds: ['p1'] })}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={true}
        onSkipPending={onSkipPending}
      />,
    )
    const btn = screen.getByRole('button', { name: /Pular quem faltou/ })
    await userEvent.click(btn)
    expect(onSkipPending).toHaveBeenCalledTimes(1)
  })

  it('não-host não vê botão de pular pendentes', () => {
    render(
      <PhaseGuessing
        game={makeGame({ qsmAnsweredPlayerIds: ['p1'] })}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.queryByRole('button', { name: /Pular quem faltou/ })).not.toBeInTheDocument()
  })

  it('mostra a contagem regressiva quando o jogo tem turnExpiresAt/answerTimeSec', () => {
    render(
      <PhaseGuessing
        game={makeGame({ turnExpiresAt: Date.now() + 12_000, answerTimeSec: 15 })}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getByText(/s restantes/)).toBeInTheDocument()
  })

  it('não mostra contagem regressiva quando não há limite de tempo configurado', () => {
    render(
      <PhaseGuessing
        game={makeGame({ turnExpiresAt: null, answerTimeSec: null })}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.queryByText(/s restantes/)).not.toBeInTheDocument()
  })

  it('mostra tag de última pergunta quando é a rodada final', () => {
    render(
      <PhaseGuessing
        game={makeGame({ qsmCurrentRoundIndex: 4, qsmRoundCount: 5 })}
        currentPlayerId="p1"
        guessInput=""
        setGuessInput={vi.fn()}
        onSend={vi.fn()}
        loading={false}
        isHost={false}
        onSkipPending={vi.fn()}
      />,
    )
    expect(screen.getAllByText(/Última pergunta/).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /Travar e apostar/ })).toBeInTheDocument()
  })
})
