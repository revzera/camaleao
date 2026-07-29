// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ImpostorRevealView } from './impostor-reveal-view'
import type { GameState, Player, Clue } from '@/components/game/game-types'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))
import confetti from 'canvas-confetti'

const players: Player[] = [
  { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
  { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
]

function baseResult(overrides: Partial<NonNullable<GameState['result']>> = {}): NonNullable<GameState['result']> {
  return {
    winner: 'civilian',
    impostorIds: ['p2'],
    eliminatedId: 'p2',
    reason: 'Impostor foi pego pela maioria dos votos',
    voteLog: [{ voterId: 'p1', targetId: 'p2' }],
    ...overrides,
  }
}

describe('ImpostorRevealView', () => {
  it('mostra vitória dos civis e quem era o impostor', () => {
    render(
      <ImpostorRevealView
        result={baseResult()}
        players={players}
        clues={[]}
        modeId="word-hint"
        turnOrder={[]}
        clueRoundQuestions={null}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Civis venceram!')).toBeInTheDocument()
    expect(screen.getAllByText('Bia').length).toBeGreaterThan(0)
    expect(confetti).toHaveBeenCalled()
  })

  it('mostra vitória do impostor quando winner !== civilian', () => {
    render(
      <ImpostorRevealView
        result={baseResult({ winner: 'impostor' })}
        players={players}
        clues={[]}
        modeId="word-hint"
        turnOrder={[]}
        clueRoundQuestions={null}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Impostor venceu!')).toBeInTheDocument()
  })

  it('word-hint mostra a palavra dos civis e a dica do impostor', () => {
    render(
      <ImpostorRevealView
        result={baseResult({
          revealSecrets: { civilian: { word: 'Praia' }, impostor: { hint: 'lugar de sol' } },
        })}
        players={players}
        clues={[]}
        modeId="word-hint"
        turnOrder={[]}
        clueRoundQuestions={null}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Praia')).toBeInTheDocument()
    expect(screen.getByText('lugar de sol')).toBeInTheDocument()
  })

  it('hidden-name mostra o nome de civis e impostor separadamente', () => {
    render(
      <ImpostorRevealView
        result={baseResult({
          revealSecrets: { civilian: { name: 'Messi' }, impostor: { name: 'Lebron James' } },
        })}
        players={players}
        clues={[]}
        modeId="hidden-name"
        turnOrder={[]}
        clueRoundQuestions={null}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Messi')).toBeInTheDocument()
    expect(screen.getByText('Lebron James')).toBeInTheDocument()
  })

  it('mostra o log de votação agrupado por alvo', () => {
    render(
      <ImpostorRevealView
        result={baseResult()}
        players={players}
        clues={[]}
        modeId="word-hint"
        turnOrder={[]}
        clueRoundQuestions={null}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('Como foi a votação')).toBeInTheDocument()
    expect(screen.getByText('levou 1 voto')).toBeInTheDocument()
  })

  it('só o host vê o botão de jogar de novo, e ele chama onReset', async () => {
    const onReset = vi.fn()
    const { rerender } = render(
      <ImpostorRevealView
        result={baseResult()}
        players={players}
        clues={[]}
        modeId="word-hint"
        turnOrder={[]}
        clueRoundQuestions={null}
        isHost={false}
        onReset={onReset}
        loading={false}
      />,
    )
    expect(screen.queryByRole('button', { name: /Jogar de novo/ })).not.toBeInTheDocument()

    rerender(
      <ImpostorRevealView
        result={baseResult()}
        players={players}
        clues={[]}
        modeId="word-hint"
        turnOrder={[]}
        clueRoundQuestions={null}
        isHost={true}
        onReset={onReset}
        loading={false}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Jogar de novo/ }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('mostra o recap de dicas quando há clues', () => {
    const clues: Clue[] = [{ playerId: 'p1', nick: 'Ana', text: 'praia', order: 0 }]
    render(
      <ImpostorRevealView
        result={baseResult()}
        players={players}
        clues={clues}
        modeId="word-hint"
        turnOrder={['p1', 'p2']}
        clueRoundQuestions={null}
        isHost={true}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByText('praia')).toBeInTheDocument()
  })
})
