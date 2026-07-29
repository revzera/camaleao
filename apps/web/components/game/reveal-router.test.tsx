// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PhaseReveal } from './reveal-router'
import type { GameState, Player } from '@/components/game/game-types'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

const players: Player[] = [
  { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
  { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
]

const baseResult: NonNullable<GameState['result']> = {
  winner: 'civilian',
  impostorIds: ['p2'],
  eliminatedId: 'p2',
  reason: 'Impostor foi pego',
}

function renderRouter(overrides: Partial<Parameters<typeof PhaseReveal>[0]> = {}) {
  return render(
    <PhaseReveal
      result={baseResult}
      players={players}
      clues={[]}
      modeId="word-hint"
      teams={null}
      teamNames={null}
      roundHistory={null}
      turnOrder={[]}
      clueRoundQuestions={null}
      currentPlayerId="p1"
      isHost={true}
      onReset={vi.fn()}
      loading={false}
      {...overrides}
    />,
  )
}

describe('PhaseReveal (reveal-router)', () => {
  it('modo who-am-i renderiza WhoAmIRevealView', () => {
    renderRouter({
      modeId: 'who-am-i',
      result: { ...baseResult, characters: [] },
    })
    expect(screen.getByText('Quem era quem')).toBeInTheDocument()
  })

  it('modo top10-duvido renderiza Top10RevealView', () => {
    renderRouter({
      modeId: 'top10-duvido',
      result: { ...baseResult, winnerPlayerIds: ['p1'] },
    })
    expect(screen.getByText('Ana venceu!')).toBeInTheDocument()
  })

  it('modo who-knows-you renderiza WhoKnowsYouRevealView', () => {
    renderRouter({
      modeId: 'who-knows-you',
      result: { ...baseResult, winner: 'draw' },
      teams: {},
      teamNames: {},
      roundHistory: [],
    })
    expect(screen.getByText('Empate!')).toBeInTheDocument()
  })

  it('modo padrão (word-hint/hidden-name) renderiza ImpostorRevealView', () => {
    renderRouter({ modeId: 'word-hint' })
    expect(screen.getByText('Civis venceram!')).toBeInTheDocument()
    expect(screen.getByText('O impostor era')).toBeInTheDocument()
  })
})
