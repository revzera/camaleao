// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Coin, Coins } from './coin'

describe('Coin', () => {
  it('renderiza o disco sem texto', () => {
    const { container } = render(<Coin />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('aplica o tamanho passado', () => {
    const { container } = render(<Coin size={30} />)
    expect(container.firstChild).toHaveStyle({ width: '30px', height: '30px' })
  })
})

describe('Coins', () => {
  it('mostra o valor numérico', () => {
    render(<Coins value={7} />)
    expect(screen.getByText('7')).toBeInTheDocument()
  })

  it('mostra 0 corretamente', () => {
    render(<Coins value={0} />)
    expect(screen.getByText('0')).toBeInTheDocument()
  })

  it('aumenta a fonte quando big=true', () => {
    render(<Coins value={12} size={20} big />)
    const el = screen.getByText('12')
    expect(el).toHaveStyle({ fontSize: '23px' })
  })
})
