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
    currentQuestionText: null,
    currentQuestionUnit: null,
    qsmRoundCount: 3,
    qsmCurrentRoundIndex: 1,
    qsmPlayerCoins: { p1: 5, p2: 3 },
    qsmAnsweredPlayerIds: [],
    qsmBettedPlayerIds: [],
    qsmRevealOrder: ['p1', 'p2'],
    qsmRevealStep: 0,
    qsmCurrentRoundResult: {
      questionId: 'q1',
      questionText: 'Qual a altura?',
      unit: 'cm',
      playerResults: [
        { playerId: 'p1', guess: 180, qualified: true, place: 1, coins: 5 },
        { playerId: 'p2', guess: 200, qualified: false, place: null, coins: 0 },
      ],
      answer: null,
      bets: null,
    },
    qsmRoundHistory: [],
    ...overrides,
  }
}

describe('PhaseRoundReveal (quem-sabe-mais)', () => {
  it('mostra jogador oculto quando ainda não foi revelado', () => {
    render(<PhaseRoundReveal game={makeGame()} isHost={true} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getAllByText('Aguardando revelação...').length).toBeGreaterThan(0)
  })

  it('mostra o palpite do jogador já revelado', () => {
    render(<PhaseRoundReveal game={makeGame({ qsmRevealStep: 1 })} isHost={true} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('180')).toBeInTheDocument()
    expect(screen.getByText('Ana')).toBeInTheDocument()
  })

  it('mostra "Estourou" para quem passou do valor', () => {
    render(<PhaseRoundReveal game={makeGame({ qsmRevealStep: 2 })} isHost={true} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('Estourou')).toBeInTheDocument()
  })

  it('host vê botão pra revelar o próximo jogador', async () => {
    const onAdvance = vi.fn()
    render(<PhaseRoundReveal game={makeGame()} isHost={true} onAdvance={onAdvance} loading={false} />)
    const btn = screen.getByRole('button', { name: /Revelar Ana/ })
    await userEvent.click(btn)
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })

  it('não-host vê mensagem de espera sem botão', () => {
    render(<PhaseRoundReveal game={makeGame()} isHost={false} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('Esperando o host revelar')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('mostra "Ver placar final" na última rodada totalmente revelada', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({ qsmCurrentRoundIndex: 2, qsmRoundCount: 3, qsmRevealStep: 2 })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Ver placar final/ })).toBeInTheDocument()
  })

  it('mostra "Próxima rodada" quando não é a última rodada e todos revelados', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({ qsmRevealStep: 2 })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('button', { name: /Próxima rodada/ })).toBeInTheDocument()
  })

  it('não mostra a resposta certa antes de tudo revelado', () => {
    render(<PhaseRoundReveal game={makeGame({ qsmRevealStep: 1 })} isHost={true} onAdvance={vi.fn()} loading={false} />)
    expect(screen.getByText('revelando...')).toBeInTheDocument()
  })

  it('regra closest-farthest: mostra delta negativo sem prefixo "+" e sem "Estourou"', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({
          qsmRevealStep: 2,
          qsmCurrentRoundResult: {
            questionId: 'q1',
            questionText: 'Qual a altura?',
            unit: 'cm',
            playerResults: [
              { playerId: 'p1', guess: 180, qualified: true, place: null, coins: 1 },
              { playerId: 'p2', guess: 300, qualified: true, place: null, coins: -1 },
            ],
            answer: null,
            bets: null,
          },
        })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.queryByText('Estourou')).not.toBeInTheDocument()
    expect(screen.getByText('+1')).toBeInTheDocument()
    expect(screen.getByText('-1')).toBeInTheDocument()
  })

  it('mostra a resposta certa quando tudo foi revelado', () => {
    render(
      <PhaseRoundReveal
        game={makeGame({ qsmRevealStep: 2, qsmCurrentRoundResult: { ...makeGame().qsmCurrentRoundResult!, answer: 187 } })}
        isHost={true}
        onAdvance={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('187')).toBeInTheDocument()
  })

  it('no fim, quem pontuou vem antes de quem estourou, e a própria pessoa é "Você"', () => {
    const result = makeGame().qsmCurrentRoundResult!
    const game = makeGame({
      qsmRevealStep: 2, qsmRevealOrder: ['p2', 'p1'],
      qsmCurrentRoundResult: { ...result, answer: 187, playerResults: [{ playerId: 'p2', guess: 200, qualified: false, place: null, coins: 0 }, { playerId: 'p1', guess: 180, qualified: true, place: 1, coins: 5 }] },
    })
    const { container } = render(<PhaseRoundReveal game={game} currentPlayerId="p2" isHost={false} onAdvance={vi.fn()} loading={false} />)
    const cards = [...container.querySelectorAll('.clue')]
    expect(cards[0]).toHaveTextContent('Ana')
    expect(cards[1]).toHaveTextContent('Você')
    expect(cards[1]).toHaveClass('clue--empty')
  })
})
