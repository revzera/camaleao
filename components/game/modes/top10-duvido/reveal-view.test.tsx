// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Top10RevealView } from './reveal-view'
import type { GameState, Player } from '@/components/game/game-types'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players: Player[] = [
  { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
  { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
]

function baseResult(overrides: Partial<NonNullable<GameState['result']>> = {}): NonNullable<GameState['result']> {
  return {
    winner: 'p1',
    impostorIds: [],
    eliminatedId: null,
    reason: 'Ana sobreviveu com mais vidas',
    winnerPlayerIds: ['p1'],
    ...overrides,
  }
}

describe('Top10RevealView', () => {
  it('mostra o vencedor', () => {
    render(<Top10RevealView result={baseResult()} players={players} isHost={true} onReset={vi.fn()} loading={false} />)
    expect(screen.getByText('Ana venceu!')).toBeInTheDocument()
  })

  it('mostra "Empate!" quando não há winnerPlayerIds', () => {
    render(
      <Top10RevealView
        result={baseResult({ winnerPlayerIds: undefined })}
        players={players}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Empate!')).toBeInTheDocument()
  })

  it('mostra a lista revelada em ordem de rank com quem achou cada item', () => {
    render(
      <Top10RevealView
        result={baseResult({
          top10Reveal: {
            title: 'Filmes mais vistos',
            valueLabel: 'bilheteria',
            targets: [
              { rank: 2, id: 'a', names: ['Titanic'], value: '$2b' },
              { rank: 1, id: 'b', names: ['Avatar'], value: '$3b' },
            ],
            log: [
              { playerId: 'p1', nick: 'Ana', text: 'vi esse filme ano passado', matchedItem: 'b', valid: true, challengedBy: null, order: 0 },
            ],
          },
        })}
        players={players}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('A lista era: Filmes mais vistos')).toBeInTheDocument()
    expect(screen.getByText('Avatar')).toBeInTheDocument()
    expect(screen.getByText('Titanic')).toBeInTheDocument()
    expect(screen.getByText('— Ana')).toBeInTheDocument()
  })

  it('mostra o log completo de quem disse o quê, com desafiante', () => {
    render(
      <Top10RevealView
        result={baseResult({
          top10Reveal: {
            title: 'Filmes',
            valueLabel: null,
            targets: [],
            log: [
              { playerId: 'p1', nick: 'Ana', text: 'Titanic', matchedItem: null, valid: false, challengedBy: 'p2', order: 0 },
            ],
          },
        })}
        players={players}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Quem disse o quê')).toBeInTheDocument()
    expect(screen.getByText('blefe')).toBeInTheDocument()
    expect(screen.getByText('duvidado por Bia')).toBeInTheDocument()
  })

  it('só o host vê "Jogar de novo" e ele chama onReset', async () => {
    const onReset = vi.fn()
    const { rerender } = render(
      <Top10RevealView result={baseResult()} players={players} isHost={false} onReset={onReset} loading={false} />,
    )
    expect(screen.queryByRole('button', { name: /Jogar de novo/ })).not.toBeInTheDocument()

    rerender(<Top10RevealView result={baseResult()} players={players} isHost={true} onReset={onReset} loading={false} />)
    await userEvent.click(screen.getByRole('button', { name: /Jogar de novo/ }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })
})
