// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './button'

describe('Button', () => {
  it('renderiza o texto e responde a clique', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Clique aqui</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Clique aqui' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('desabilitado não dispara onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick} disabled>Não clicável</Button>)
    const btn = screen.getByRole('button', { name: 'Não clicável' })
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('fullWidth aplica width 100%', () => {
    render(<Button fullWidth>Largo</Button>)
    expect(screen.getByRole('button')).toHaveStyle({ width: '100%' })
  })

  it('encaminha a ref pro elemento <button>', () => {
    let ref: HTMLButtonElement | null = null
    render(
      <Button
        ref={(el) => {
          ref = el
        }}
      >
        Com ref
      </Button>,
    )
    expect(ref).toBeInstanceOf(HTMLButtonElement)
  })
})
