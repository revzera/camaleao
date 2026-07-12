// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VoteOption } from './vote-option'

describe('VoteOption', () => {
  it('chama onSelect ao clicar', async () => {
    const onSelect = vi.fn()
    render(<VoteOption nick="Bia" color="#3A47A6" selected={false} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'B Bia' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('selected mostra o ícone de check', () => {
    const { container } = render(<VoteOption nick="Caio" color="#3A47A6" selected onSelect={() => {}} />)
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('não selecionado não mostra o ícone de check', () => {
    const { container } = render(<VoteOption nick="Caio" color="#3A47A6" selected={false} onSelect={() => {}} />)
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('disabled não dispara onSelect e desabilita o botão', async () => {
    const onSelect = vi.fn()
    render(<VoteOption nick="Dudu" color="#3A47A6" selected={false} onSelect={onSelect} disabled />)
    const btn = screen.getByRole('button', { name: 'D Dudu' })
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onSelect).not.toHaveBeenCalled()
  })
})
