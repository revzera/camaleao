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
  it('modo who-am-i renderiza WhoAmIRevealView', async () => {
    renderRouter({
      modeId: 'who-am-i',
      result: { ...baseResult, characters: [] },
    })
    expect(await screen.findByText('Quem era quem')).toBeInTheDocument()
  })

  it('modo top10-duvido renderiza Top10RevealView', async () => {
    renderRouter({
      modeId: 'top10-duvido',
      result: { ...baseResult, winnerPlayerIds: ['p1'] },
    })
    expect(await screen.findByText('Ana venceu!')).toBeInTheDocument()
  })

  it('modo who-knows-you renderiza WhoKnowsYouRevealView', async () => {
    renderRouter({
      modeId: 'who-knows-you',
      result: { ...baseResult, winner: 'draw' },
      teams: {},
      teamNames: {},
      roundHistory: [],
    })
    expect(await screen.findByText('Empate!')).toBeInTheDocument()
  })

  it('modo padrão (word-hint/hidden-name) renderiza ImpostorRevealView', async () => {
    renderRouter({ modeId: 'word-hint' })
    expect(await screen.findByText('Civis venceram!')).toBeInTheDocument()
    expect(await screen.findByText('O impostor era')).toBeInTheDocument()
  })
})
