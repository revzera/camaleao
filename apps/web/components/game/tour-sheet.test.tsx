// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TourSheet, TourHelpButton, MODE_TOURS, hasSeenTour } from './tour-sheet'

describe('hasSeenTour', () => {
  beforeEach(() => localStorage.clear())

  it('retorna false quando nunca visto', () => {
    expect(hasSeenTour('word-hint')).toBe(false)
  })

  it('retorna true depois que o tour marca como visto (via finish)', async () => {
    const onClose = vi.fn()
    render(<TourSheet open tour={MODE_TOURS['word-hint']} onClose={onClose} />)
    // navega até o último passo pra achar o botão "Bora jogar!"
    const steps = MODE_TOURS['word-hint'].steps.length
    for (let i = 0; i < steps - 1; i++) {
      await userEvent.click(screen.getByText('Próximo'))
    }
    await userEvent.click(screen.getByText('Bora jogar!'))
    expect(hasSeenTour('word-hint')).toBe(true)
    expect(onClose).toHaveBeenCalled()
  })
})

describe('TourHelpButton', () => {
  it('chama onClick ao ser tocado', async () => {
    const onClick = vi.fn()
    render(<TourHelpButton onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Como jogar' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('TourSheet', () => {
  it('mostra o primeiro passo do tour do modo', () => {
    render(<TourSheet open tour={MODE_TOURS['word-hint']} onClose={vi.fn()} />)
    expect(screen.getByText(MODE_TOURS['word-hint'].steps[0].title)).toBeInTheDocument()
  })

  it('avança pro próximo passo ao clicar em "Próximo"', async () => {
    render(<TourSheet open tour={MODE_TOURS['word-hint']} onClose={vi.fn()} />)
    await userEvent.click(screen.getByText('Próximo'))
    expect(screen.getByText(MODE_TOURS['word-hint'].steps[1].title)).toBeInTheDocument()
  })

  it('volta pro passo anterior ao clicar na seta de voltar', async () => {
    render(<TourSheet open tour={MODE_TOURS['word-hint']} onClose={vi.fn()} />)
    await userEvent.click(screen.getByText('Próximo'))
    // botão de voltar só existe a partir do segundo passo (i > 0), sem texto — usa aria via ícone
    const buttons = screen.getAllByRole('button')
    // o primeiro botão do rodapé de navegação é o de voltar (ArrowLeft), sem texto acessível — clica pelo índice
    await userEvent.click(buttons[buttons.length - 2])
    expect(screen.getByText(MODE_TOURS['word-hint'].steps[0].title)).toBeInTheDocument()
  })

  it('chama onClose ao clicar no botão fechar', async () => {
    const onClose = vi.fn()
    render(<TourSheet open tour={MODE_TOURS['word-hint']} onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('reinicia no passo 0 quando reaberto', async () => {
    const { rerender } = render(<TourSheet open tour={MODE_TOURS['word-hint']} onClose={vi.fn()} />)
    await userEvent.click(screen.getByText('Próximo'))
    expect(screen.getByText(MODE_TOURS['word-hint'].steps[1].title)).toBeInTheDocument()

    rerender(<TourSheet open={false} tour={MODE_TOURS['word-hint']} onClose={vi.fn()} />)
    rerender(<TourSheet open tour={MODE_TOURS['word-hint']} onClose={vi.fn()} />)
    expect(screen.getByText(MODE_TOURS['word-hint'].steps[0].title)).toBeInTheDocument()
  })
})

describe('MODE_TOURS', () => {
  it('tem um tour registrado por modo real do app', () => {
    expect(Object.keys(MODE_TOURS).sort()).toEqual(
      ['word-hint', 'hidden-name', 'who-knows-you', 'top10-duvido', 'who-am-i', 'quem-sabe-mais', 'pistas', 'amigo-da-onca', 'conversa-fiada'].sort(),
      ['word-hint', 'hidden-name', 'who-knows-you', 'top10-duvido', 'who-am-i', 'quem-sabe-mais', 'pistas', 'amigo-da-onca', 'na-medida'].sort(),
    )
  })
})
