// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ModeCarousel } from './mode-carousel'
import { modesMeta } from '@/lib/game/modes/meta'

const modes = modesMeta.slice(0, 2)

// jsdom não implementa a Pointer Capture API — o carrossel usa
// setPointerCapture/hasPointerCapture/releasePointerCapture só pro gesto de
// arrastar com mouse, que não é o foco destes testes (clique/teclado).
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', { value: vi.fn(), writable: true })
  Object.defineProperty(HTMLElement.prototype, 'hasPointerCapture', { value: vi.fn(() => false), writable: true })
  Object.defineProperty(HTMLElement.prototype, 'releasePointerCapture', { value: vi.fn(), writable: true })
  // jsdom também não implementa elementFromPoint, usado pelo endDrag do
  // gesto de mouse pra descobrir qual card está sob o cursor no pointerup.
  document.elementFromPoint = vi.fn(() => null)
})

describe('ModeCarousel', () => {
  it('renderiza um card por modo', () => {
    render(<ModeCarousel modes={modes} selectedId={modes[0].id} onSelect={() => {}} />)
    expect(screen.getByText(modes[0].name)).toBeInTheDocument()
    expect(screen.getByText(modes[1].name)).toBeInTheDocument()
  })

  it('marca o card selecionado com aria-pressed', () => {
    render(<ModeCarousel modes={modes} selectedId={modes[0].id} onSelect={() => {}} />)
    const cards = screen.getAllByRole('button').filter((b) => b.hasAttribute('data-mode-id'))
    const selectedCard = cards.find((c) => c.getAttribute('data-mode-id') === modes[0].id)
    const otherCard = cards.find((c) => c.getAttribute('data-mode-id') === modes[1].id)
    expect(selectedCard).toHaveAttribute('aria-pressed', 'true')
    expect(otherCard).toHaveAttribute('aria-pressed', 'false')
  })

  it('chama onSelect ao clicar em um card', async () => {
    const onSelect = vi.fn()
    render(<ModeCarousel modes={modes} selectedId={modes[0].id} onSelect={onSelect} />)
    const cards = screen.getAllByRole('button').filter((b) => b.hasAttribute('data-mode-id'))
    const otherCard = cards.find((c) => c.getAttribute('data-mode-id') === modes[1].id)!
    await userEvent.click(otherCard)
    expect(onSelect).toHaveBeenCalledWith(modes[1])
  })

  it('chama onSelect ao pressionar Enter em um card focado', async () => {
    const onSelect = vi.fn()
    render(<ModeCarousel modes={modes} selectedId={modes[0].id} onSelect={onSelect} />)
    const cards = screen.getAllByRole('button').filter((b) => b.hasAttribute('data-mode-id'))
    const otherCard = cards.find((c) => c.getAttribute('data-mode-id') === modes[1].id)!
    otherCard.focus()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith(modes[1])
  })

  it('desabilita interação quando disabled é true', () => {
    render(<ModeCarousel modes={modes} selectedId={modes[0].id} onSelect={() => {}} disabled />)
    const cards = screen.getAllByRole('button').filter((b) => b.hasAttribute('data-mode-id'))
    cards.forEach((c) => {
      expect(c).toHaveAttribute('aria-disabled', 'true')
      expect(c).toHaveAttribute('tabIndex', '-1')
    })
  })

  it('chama onInfoClick ao clicar no selo "como jogar", sem disparar onSelect', async () => {
    const onSelect = vi.fn()
    const onInfoClick = vi.fn()
    render(
      <ModeCarousel modes={modes} selectedId={modes[0].id} onSelect={onSelect} onInfoClick={onInfoClick} />
    )
    const infoBtn = screen.getByRole('button', { name: `Como jogar: ${modes[1].name}` })
    await userEvent.click(infoBtn)
    expect(onInfoClick).toHaveBeenCalledWith(modes[1])
    expect(onSelect).not.toHaveBeenCalled()
  })
})
