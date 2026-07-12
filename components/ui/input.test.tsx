// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './input'

describe('Input', () => {
  it('aceita digitação e dispara onChange', async () => {
    const onChange = vi.fn()
    render(<Input placeholder="Seu nome" onChange={onChange} />)
    const input = screen.getByPlaceholderText('Seu nome')
    await userEvent.type(input, 'Ana')
    expect(input).toHaveValue('Ana')
    expect(onChange).toHaveBeenCalled()
  })

  // jsdom rejeita `var(--x)` num color-typed property (borderColor) via
  // getComputedStyle — checa o atributo style bruto em vez do computed style.
  it('error=true deixa a borda vermelha', () => {
    render(<Input placeholder="Campo" error />)
    expect(screen.getByPlaceholderText('Campo').getAttribute('style')).toContain('border-color: var(--color-tomato)')
  })

  it('align="center" centraliza o texto', () => {
    render(<Input placeholder="Centralizado" align="center" />)
    expect(screen.getByPlaceholderText('Centralizado')).toHaveStyle({ textAlign: 'center' })
  })
})
