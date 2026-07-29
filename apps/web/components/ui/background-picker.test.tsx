// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BackgroundSwatchPicker } from './background-picker'

describe('BackgroundSwatchPicker', () => {
  it('renderiza as duas opções', () => {
    render(<BackgroundSwatchPicker value="halftone-corners" onChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Gibi' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pontilhado' })).toBeInTheDocument()
  })

  it('chama onChange com o id correto ao clicar', async () => {
    const onChange = vi.fn()
    render(<BackgroundSwatchPicker value="halftone-corners" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Pontilhado' }))
    expect(onChange).toHaveBeenCalledWith('dot-grid')
  })

  it('marca a opção selecionada com destaque visual diferente', () => {
    render(<BackgroundSwatchPicker value="dot-grid" onChange={() => {}} />)
    const selected = screen.getByRole('button', { name: 'Pontilhado' })
    const notSelected = screen.getByRole('button', { name: 'Gibi' })
    const selectedSpan = selected.querySelector('span')
    const notSelectedSpan = notSelected.querySelector('span')
    expect(selectedSpan?.getAttribute('style')).toContain('0 0 0 3px var(--color-paper)')
    expect(notSelectedSpan?.getAttribute('style')).not.toContain('0 0 0 3px var(--color-paper)')
  })
})
