// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Keypad } from './keypad'

describe('Keypad', () => {
  it('mostra "—" quando o valor está vazio', () => {
    render(<Keypad value="" onChange={vi.fn()} />)
    expect(screen.getByText('—')).toBeInTheDocument()
  })

  it('mostra o valor atual e a unidade', () => {
    render(<Keypad value="180" onChange={vi.fn()} unit="cm" />)
    expect(screen.getByText('180')).toBeInTheDocument()
    expect(screen.getByText('cm')).toBeInTheDocument()
  })

  it('pressionar um dígito chama onChange com o valor concatenado', async () => {
    const onChange = vi.fn()
    render(<Keypad value="18" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: '0' }))
    expect(onChange).toHaveBeenCalledWith('180')
  })

  it('não deixa começar com zero', async () => {
    const onChange = vi.fn()
    render(<Keypad value="" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: '0' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('del remove o último caractere', async () => {
    const onChange = vi.fn()
    render(<Keypad value="180" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'apagar' }))
    expect(onChange).toHaveBeenCalledWith('18')
  })

  it('respeita o comprimento máximo', async () => {
    const onChange = vi.fn()
    render(<Keypad value="123456" onChange={onChange} maxLength={6} />)
    await userEvent.click(screen.getByRole('button', { name: '7' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('tem 12 botões reais (1-9, vírgula, 0, del) e nenhum botão "ok"', () => {
    render(<Keypad value="" onChange={vi.fn()} />)
    expect(screen.getAllByRole('button')).toHaveLength(12)
    expect(screen.queryByRole('button', { name: /ok/i })).not.toBeInTheDocument()
  })

  it('vírgula concatena o valor pra permitir decimais', async () => {
    const onChange = vi.fn()
    render(<Keypad value="10" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'vírgula' }))
    expect(onChange).toHaveBeenCalledWith('10,')
  })

  it('não deixa começar com vírgula', async () => {
    const onChange = vi.fn()
    render(<Keypad value="" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'vírgula' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('não deixa ter duas vírgulas', async () => {
    const onChange = vi.fn()
    render(<Keypad value="10,3" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'vírgula' }))
    expect(onChange).not.toHaveBeenCalled()
  })
})
