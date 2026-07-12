// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GameHeader } from './game-header'

describe('GameHeader', () => {
  it('renderiza eyebrow e título', () => {
    render(<GameHeader eyebrow="Sala ABC123" title="Camaleão" />)
    expect(screen.getByText('Sala ABC123')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Camaleão' })).toBeInTheDocument()
  })

  it('renderiza a action quando fornecida', () => {
    render(<GameHeader eyebrow="x" title="y" action={<button>Sair</button>} />)
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument()
  })

  it('sem action, não quebra e não renderiza nada extra', () => {
    render(<GameHeader eyebrow="x" title="y" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
