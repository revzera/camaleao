// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PlayerCard } from './player-card'

const basePlayer = {
  id: 'p1',
  nick: 'Ana',
  color: '#3A47A6',
  isHost: false,
  connected: true,
}

describe('PlayerCard', () => {
  it('renderiza o nick do jogador', () => {
    render(<PlayerCard player={basePlayer} isMe={false} />)
    expect(screen.getByText('Ana')).toBeInTheDocument()
  })

  it('mostra "(você)" quando isMe é true', () => {
    render(<PlayerCard player={basePlayer} isMe />)
    expect(screen.getByText('(você)')).toBeInTheDocument()
  })

  it('não mostra "(você)" quando isMe é false', () => {
    render(<PlayerCard player={basePlayer} isMe={false} />)
    expect(screen.queryByText('(você)')).not.toBeInTheDocument()
  })

  it('mostra selo de Host quando isHost é true', () => {
    render(<PlayerCard player={{ ...basePlayer, isHost: true }} isMe={false} />)
    expect(screen.getByText('Host')).toBeInTheDocument()
  })

  it('não mostra selo de Host quando isHost é false', () => {
    render(<PlayerCard player={basePlayer} isMe={false} />)
    expect(screen.queryByText('Host')).not.toBeInTheDocument()
  })

  it('não renderiza botão de kick quando onKick não é passado', () => {
    render(<PlayerCard player={basePlayer} isMe={false} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renderiza botão de kick e chama onKick ao clicar', async () => {
    const onKick = vi.fn()
    render(<PlayerCard player={basePlayer} isMe={false} onKick={onKick} />)
    const btn = screen.getByRole('button', { name: 'Kickar Ana' })
    expect(btn).toBeInTheDocument()
    await userEvent.click(btn)
    expect(onKick).toHaveBeenCalledTimes(1)
  })
})
