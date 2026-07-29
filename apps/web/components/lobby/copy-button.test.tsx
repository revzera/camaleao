// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CopyButton } from './copy-button'

describe('CopyButton', () => {
  beforeEach(() => {
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    })
  })

  it('renderiza o label inicial', () => {
    render(<CopyButton value="ABC123" label="Copiar código" />)
    expect(screen.getByRole('button', { name: /Copiar código/ })).toBeInTheDocument()
  })

  it('copia o valor pra clipboard e mostra "Copiado!" ao clicar', async () => {
    render(<CopyButton value="ABC123" label="Copiar código" />)
    await userEvent.click(screen.getByRole('button', { name: /Copiar código/ }))

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('ABC123')
    await waitFor(() => {
      expect(screen.getByText('Copiado!')).toBeInTheDocument()
    })
  })

  it('volta pro label original depois de 2s', async () => {
    vi.useFakeTimers()
    render(<CopyButton value="ABC123" label="Copiar código" />)

    fireEvent.click(screen.getByRole('button'))
    await vi.waitFor(() => {
      expect(screen.getByText('Copiado!')).toBeInTheDocument()
    })

    vi.advanceTimersByTime(2000)
    await vi.waitFor(() => {
      expect(screen.getByText('Copiar código')).toBeInTheDocument()
    })
    vi.useRealTimers()
  })
})
