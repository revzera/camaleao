// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PLAYER_FACES } from '@/lib/game/content/player-faces'
import { FacePicker } from './face-picker'

describe('FacePicker', () => {
  it('mostra todos, marca o atual e escolhe com um toque', async () => {
    const onChange = vi.fn()
    const onClose = vi.fn()
    render(<FacePicker open onClose={onClose} color="#E14B33" value="iara" onChange={onChange} />)
    expect(document.querySelectorAll('.face-grid button')).toHaveLength(PLAYER_FACES.length)
    expect(screen.getByRole('button', { name: 'Iara' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Saci' }))
    expect(onChange).toHaveBeenCalledWith('saci')
    expect(onClose).toHaveBeenCalled()
  })
})
