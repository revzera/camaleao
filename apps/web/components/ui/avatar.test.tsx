// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Avatar } from './avatar'

describe('Avatar', () => {
  it('mostra a inicial do nick em maiúscula', () => {
    render(<Avatar nick="ricardo" color="#3A47A6" />)
    expect(screen.getByText('R')).toBeInTheDocument()
  })

  it('nick vazio cai no "?"', () => {
    render(<Avatar nick="" color="#3A47A6" />)
    expect(screen.getByText('?')).toBeInTheDocument()
  })

  it('tamanho customizado é aplicado', () => {
    const { container } = render(<Avatar nick="Bia" color="#000" size={80} />)
    const box = container.firstChild?.firstChild as HTMLElement
    expect(box).toHaveStyle({ width: '80px', height: '80px' })
  })
})
