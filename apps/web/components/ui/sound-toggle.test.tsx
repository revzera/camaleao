// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SoundToggle } from './sound-toggle'


describe('SoundToggle', () => {
  beforeEach(() => localStorage.clear())

  it('começa ligado, desliga e lembra da escolha', async () => {
    const { unmount } = render(<SoundToggle />)
    await userEvent.click(screen.getByRole('button', { name: 'Som ligado' }))
    expect(screen.getByRole('button', { name: 'Som desligado' })).toBeInTheDocument()
    unmount()
    render(<SoundToggle />)
    expect(screen.getByRole('button', { name: 'Som desligado' })).toBeInTheDocument()
  })
})
