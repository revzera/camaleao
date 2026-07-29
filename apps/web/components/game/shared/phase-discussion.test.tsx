// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseDiscussion } from './phase-discussion'
import type { Player, Clue } from '@/components/game/game-types'

const players: Player[] = [
  { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
  { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true },
]

const clues: Clue[] = [
  { playerId: 'p1', nick: 'Ana', text: 'praia', order: 0 },
  { playerId: 'p2', nick: 'Bia', text: 'sol', order: 1 },
]

describe('PhaseDiscussion', () => {
  it('renderiza o título e não mostra lista de dicas quando vazia', () => {
    render(
      <PhaseDiscussion clues={[]} players={players} isHost={false} loading={false} onNext={vi.fn()} />,
    )
    expect(screen.getByText('Falem alto!')).toBeInTheDocument()
    expect(screen.queryByText('Dicas até agora')).not.toBeInTheDocument()
  })

  it('mostra a lista de dicas quando houver', () => {
    render(
      <PhaseDiscussion clues={clues} players={players} isHost={false} loading={false} onNext={vi.fn()} />,
    )
    expect(screen.getByText('praia')).toBeInTheDocument()
    expect(screen.getByText('sol')).toBeInTheDocument()
  })

  it('só o host vê o botão "Abrir votação"', () => {
    const { rerender } = render(
      <PhaseDiscussion clues={clues} players={players} isHost={false} loading={false} onNext={vi.fn()} />,
    )
    expect(screen.queryByRole('button', { name: /Abrir votação/ })).not.toBeInTheDocument()

    rerender(
      <PhaseDiscussion clues={clues} players={players} isHost={true} loading={false} onNext={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: /Abrir votação/ })).toBeInTheDocument()
  })

  it('chama onNext ao clicar em Abrir votação', async () => {
    const onNext = vi.fn()
    render(
      <PhaseDiscussion clues={clues} players={players} isHost={true} loading={false} onNext={onNext} />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Abrir votação/ }))
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('desabilita o botão de host quando loading', () => {
    render(
      <PhaseDiscussion clues={clues} players={players} isHost={true} loading={true} onNext={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: /Abrir votação/ })).toBeDisabled()
  })
})
