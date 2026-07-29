// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Badge } from './badge'

describe('Badge', () => {
  it('renderiza o texto passado', () => {
    render(<Badge>Impostor</Badge>)
    expect(screen.getByText('Impostor')).toBeInTheDocument()
  })

  it('usa tone="gold" por padrão', () => {
    render(<Badge>Padrão</Badge>)
    const el = screen.getByText('Padrão')
    expect(el).toHaveStyle({ background: 'var(--color-marigold)' })
  })

  it('aplica a cor do tone escolhido', () => {
    render(<Badge tone="impostor">Perigo</Badge>)
    const el = screen.getByText('Perigo')
    expect(el).toHaveStyle({ background: 'var(--color-tomato)' })
  })

  it('style customizado sobrescreve o do tone', () => {
    render(<Badge tone="gold" style={{ background: 'red' }}>Custom</Badge>)
    expect(screen.getByText('Custom')).toHaveStyle({ background: 'red' })
  })
})
