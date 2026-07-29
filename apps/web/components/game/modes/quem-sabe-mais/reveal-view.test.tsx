// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QuemSabeMaisRevealView } from './reveal-view'
import type { GameState } from '@/components/game/game-types'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const PLAYERS: GameState['players'] = [
  { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
  { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
  { id: 'p3', nick: 'Caio', color: '#333', isHost: false, connected: true },
]

function makeResult(overrides: Partial<NonNullable<GameState['result']>> = {}): NonNullable<GameState['result']> {
  return {
    winner: 'players',
    impostorIds: [],
    eliminatedId: null,
    reason: 'Ana venceu com 8 moedas',
    winnerPlayerIds: ['p1'],
    ...overrides,
  }
}

describe('QuemSabeMaisRevealView', () => {
  it('mostra o vencedor e o placar final por moedas', () => {
    render(
      <QuemSabeMaisRevealView
        result={makeResult()}
        players={PLAYERS}
        qsmPlayerCoins={{ p1: 8, p2: 5, p3: 1 }}
        qsmRoundHistory={null}
        currentPlayerId="p1"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Ana sabe mais!')).toBeInTheDocument()
    expect(screen.getByText('Você venceu! 🎉')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('mostra texto de empate quando o resultado é draw', () => {
    render(
      <QuemSabeMaisRevealView
        result={makeResult({ winner: 'draw', winnerPlayerIds: undefined })}
        players={PLAYERS}
        qsmPlayerCoins={{ p1: 5, p2: 5, p3: 1 }}
        qsmRoundHistory={null}
        currentPlayerId="p1"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Empate!')).toBeInTheDocument()
    expect(screen.getByText('Ninguém levou')).toBeInTheDocument()
  })

  it('mostra o histórico de rodadas quando presente', () => {
    render(
      <QuemSabeMaisRevealView
        result={makeResult()}
        players={PLAYERS}
        qsmPlayerCoins={{ p1: 8, p2: 5, p3: 1 }}
        qsmRoundHistory={[
          {
            questionId: 'q1',
            questionText: 'Qual a altura do Cristiano Ronaldo?',
            unit: 'cm',
            answer: 187,
            playerResults: [
              { playerId: 'p1', guess: 180, qualified: true, place: 1, coins: 5 },
              { playerId: 'p2', guess: 200, qualified: false, place: null, coins: 0 },
            ],
          },
        ]}
        currentPlayerId="p1"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Histórico de rodadas')).toBeInTheDocument()
    expect(screen.getByText('Qual a altura do Cristiano Ronaldo?')).toBeInTheDocument()
  })

  it('host vê botão de voltar pro lobby, que chama onReset', async () => {
    const onReset = vi.fn()
    render(
      <QuemSabeMaisRevealView
        result={makeResult()}
        players={PLAYERS}
        qsmPlayerCoins={{ p1: 8, p2: 5, p3: 1 }}
        qsmRoundHistory={null}
        currentPlayerId="p1"
        isHost={true}
        onReset={onReset}
        loading={false}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Voltar pro lobby/ }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('regra closest-farthest: não mostra "(estourou)", mostra delta com sinal e copy de pontos', () => {
    render(
      <QuemSabeMaisRevealView
        result={makeResult()}
        players={PLAYERS}
        qsmPlayerCoins={{ p1: 5, p2: -3, p3: 2 }}
        qsmRoundHistory={[
          {
            questionId: 'q1',
            questionText: 'Qual a altura do Cristiano Ronaldo?',
            unit: 'cm',
            answer: 187,
            playerResults: [
              { playerId: 'p1', guess: 190, qualified: true, place: null, coins: 1 },
              { playerId: 'p2', guess: 100, qualified: true, place: null, coins: -1 },
              { playerId: 'p3', guess: 150, qualified: true, place: null, coins: 0 },
            ],
          },
        ]}
        qsmScoringMode="closest-farthest"
        currentPlayerId="p1"
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.queryByText(/estourou/)).not.toBeInTheDocument()
    expect(screen.getByText('+1')).toBeInTheDocument()
    expect(screen.getByText('-1')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText(/Mais pontos vence/)).toBeInTheDocument()
  })

  it('não-host não vê botão de voltar pro lobby', () => {
    render(
      <QuemSabeMaisRevealView
        result={makeResult()}
        players={PLAYERS}
        qsmPlayerCoins={{ p1: 8, p2: 5, p3: 1 }}
        qsmRoundHistory={null}
        currentPlayerId="p2"
        isHost={false}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.queryByRole('button', { name: /Voltar pro lobby/ })).not.toBeInTheDocument()
  })
})
