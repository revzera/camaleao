// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Top10RevealView } from './reveal-view'

vi.mock('canvas-confetti', () => ({ default: vi.fn() }))

describe('Top10RevealView com vitória dividida', () => {
  it('mostra o nome de todos que empataram', () => {
    render(
      <Top10RevealView
        result={{ winner: 'players', impostorIds: [], eliminatedId: null, reason: 'A lista acabou com 2 vidas pra cada', winnerPlayerIds: ['a', 'b'] }}
        players={['a', 'b', 'c'].map((id) => ({ id, nick: id.toUpperCase(), color: '#111111', isHost: false, connected: true }))}
        isHost={false}
        onReset={vi.fn()}
        loading={false}
      />,
    )
    expect(screen.getByRole('heading', { name: 'A e B venceram!' })).toBeInTheDocument()
  })
})
