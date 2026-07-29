// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Sheet } from './sheet'

describe('Sheet', () => {
  it('renderiza título, conteúdo e footer quando aberto', () => {
    render(
      <Sheet open onClose={() => {}} title="Configurações" footer={<span>Rodapé</span>}>
        <p>Conteúdo do sheet</p>
      </Sheet>,
    )
    expect(screen.getByText('Configurações')).toBeInTheDocument()
    expect(screen.getByText('Conteúdo do sheet')).toBeInTheDocument()
    expect(screen.getByText('Rodapé')).toBeInTheDocument()
  })

  it('sem footer, não renderiza a área de rodapé', () => {
    render(
      <Sheet open onClose={() => {}} title="Sem rodapé">
        <p>Conteúdo</p>
      </Sheet>,
    )
    expect(screen.queryByText('Rodapé')).not.toBeInTheDocument()
  })

  it('clicar no botão de fechar chama onClose', async () => {
    const onClose = vi.fn()
    render(
      <Sheet open onClose={onClose} title="Título">
        <p>Conteúdo</p>
      </Sheet>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('travar o scroll do body enquanto aberto, e destravar ao fechar', () => {
    const { rerender } = render(
      <Sheet open onClose={() => {}} title="Título">
        <p>Conteúdo</p>
      </Sheet>,
    )
    expect(document.body.style.overflow).toBe('hidden')

    rerender(
      <Sheet open={false} onClose={() => {}} title="Título">
        <p>Conteúdo</p>
      </Sheet>,
    )
    expect(document.body.style.overflow).not.toBe('hidden')
  })
})
