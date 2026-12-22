// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FacePicker } from './face-picker'

describe('FacePicker', () => {
  it('mostra os 48, marca o atual e escolhe com um toque', async () => {
    const onChange = vi.fn()
    const onClose = vi.fn()
    render(<FacePicker open onClose={onClose} color="#E14B33" value="emoji-02" onChange={onChange} />)
    expect(screen.getAllByRole('button', { name: /^(Emojis|Retratos|Desenho animado|Sorrisões) \d+$/ })).toHaveLength(48)
    expect(screen.getByRole('button', { name: 'Emojis 2' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Retratos 3' }))
    expect(onChange).toHaveBeenCalledWith('micah-03')
    expect(onClose).toHaveBeenCalled()
  })
})
