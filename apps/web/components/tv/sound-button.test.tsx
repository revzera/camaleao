// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSoundEnabled } from '@/lib/hooks/use-game-sounds'
import { useSoundUnlocked } from './use-tv'

/** Os dois botões da TV, no mesmo lugar da tela. */
function Tools() {
  const [unlocked, unlock] = useSoundUnlocked()
  const [on, setOn] = useSoundEnabled()
  return unlocked
    ? <button type="button" onClick={() => setOn(!on)}>{on ? 'Som' : 'Sem som'}</button>
    : <button type="button" onClick={() => { unlock(); setOn(true) }}>Ligar o som</button>
}

describe('Ligar o som na TV', () => {
  beforeEach(() => localStorage.clear())

  it('liga com o mouse, o Enter e o espaço, sem desligar no mesmo toque', async () => {
    for (const how of ['mouse', '{Enter}', ' ']) {
      const { unmount } = render(<Tools />)
      const button = screen.getByText('Ligar o som')
      if (how === 'mouse') await userEvent.click(button)
      else { button.focus(); await userEvent.keyboard(how) }
      expect(screen.getByRole('button')).toHaveTextContent(/^Som$/)
      unmount()
    }
  })

  it('as setas do controle também liberam', () => {
    render(<Tools />)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByRole('button')).toHaveTextContent(/^Som$/)
  })
})
