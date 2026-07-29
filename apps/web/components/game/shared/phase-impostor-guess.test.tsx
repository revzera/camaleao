// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseGuess } from './phase-impostor-guess'

describe('PhaseGuess', () => {
  it('impostor vê o formulário de palpite, civil vê tela de espera', () => {
    const { rerender } = render(
      <PhaseGuess isImpostor={true} guessInput="" setGuessInput={vi.fn()} onGuess={vi.fn()} loading={false} />,
    )
    expect(screen.getByText('Você foi pego.')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Qual era a palavra?')).toBeInTheDocument()

    rerender(
      <PhaseGuess isImpostor={false} guessInput="" setGuessInput={vi.fn()} onGuess={vi.fn()} loading={false} />,
    )
    expect(screen.getByText('O impostor foi pego')).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('Qual era a palavra?')).not.toBeInTheDocument()
    expect(screen.getByText('Aguardando o palpite')).toBeInTheDocument()
  })

  it('botão Palpitar desabilitado com input vazio, habilita com texto', () => {
    const { rerender } = render(
      <PhaseGuess isImpostor={true} guessInput="" setGuessInput={vi.fn()} onGuess={vi.fn()} loading={false} />,
    )
    expect(screen.getByRole('button', { name: 'Palpitar' })).toBeDisabled()

    rerender(
      <PhaseGuess isImpostor={true} guessInput="Sabrina" setGuessInput={vi.fn()} onGuess={vi.fn()} loading={false} />,
    )
    expect(screen.getByRole('button', { name: 'Palpitar' })).not.toBeDisabled()
  })

  it('clique em Palpitar chama onGuess', async () => {
    const onGuess = vi.fn()
    render(
      <PhaseGuess isImpostor={true} guessInput="Sabrina" setGuessInput={vi.fn()} onGuess={onGuess} loading={false} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Palpitar' }))
    expect(onGuess).toHaveBeenCalledTimes(1)
  })

  it('Enter no input chama onGuess', () => {
    const onGuess = vi.fn()
    render(
      <PhaseGuess isImpostor={true} guessInput="Sabrina" setGuessInput={vi.fn()} onGuess={onGuess} loading={false} />,
    )
    fireEvent.keyDown(screen.getByPlaceholderText('Qual era a palavra?'), { key: 'Enter' })
    expect(onGuess).toHaveBeenCalledTimes(1)
  })

  it('setGuessInput é chamado ao digitar', async () => {
    const setGuessInput = vi.fn()
    render(
      <PhaseGuess isImpostor={true} guessInput="" setGuessInput={setGuessInput} onGuess={vi.fn()} loading={false} />,
    )
    await userEvent.type(screen.getByPlaceholderText('Qual era a palavra?'), 'a')
    expect(setGuessInput).toHaveBeenCalled()
  })
})
