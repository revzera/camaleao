// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { JoinForm } from './join-form'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'

const refresh = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}))

describe('JoinForm', () => {
  beforeEach(() => {
    refresh.mockClear()
    vi.stubGlobal('fetch', vi.fn())
    localStorage.clear()
    localStorage.setItem('cml-face', 'micah-05')
  })

  it('renderiza o código da sala e o campo de nome', () => {
    render(<JoinForm roomCode="AB12" />)
    expect(screen.getByText('Sala AB12')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Seu nome')).toBeInTheDocument()
  })

  it('renderiza um botão por cor disponível', () => {
    render(<JoinForm roomCode="AB12" />)
    PLAYER_COLORS.forEach((c) => {
      expect(screen.getByRole('button', { name: c })).toBeInTheDocument()
    })
  })

  it('botão de entrar fica desabilitado sem nick', () => {
    render(<JoinForm roomCode="AB12" />)
    expect(screen.getByRole('button', { name: 'Entrar na sala' })).toBeDisabled()
  })

  it('botão de entrar habilita depois de digitar um nick', async () => {
    render(<JoinForm roomCode="AB12" />)
    await userEvent.type(screen.getByPlaceholderText('Seu nome'), 'Zeca')
    expect(screen.getByRole('button', { name: 'Entrar na sala' })).toBeEnabled()
  })

  it('cores ocupadas ficam desabilitadas e não são selecionáveis', async () => {
    const taken = [PLAYER_COLORS[0]]
    render(<JoinForm roomCode="AB12" takenColors={taken} />)
    const takenBtn = screen.getByRole('button', { name: `${taken[0]} (ocupada)` })
    expect(takenBtn).toBeDisabled()
  })

  it('seleciona a próxima cor livre por padrão quando a primeira está ocupada', () => {
    const taken = [PLAYER_COLORS[0]]
    render(<JoinForm roomCode="AB12" takenColors={taken} />)
    // a segunda cor livre (PLAYER_COLORS[1]) deve estar selecionada por padrão
    const freeBtn = screen.getByRole('button', { name: PLAYER_COLORS[1] })
    expect(freeBtn.getAttribute('style')).toContain('0 0 0 3px var(--color-paper)')
  })

  it('envia POST para /api/rooms/{code}/join e chama router.refresh no sucesso', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    })

    render(<JoinForm roomCode="AB12" />)
    await userEvent.type(screen.getByPlaceholderText('Seu nome'), 'Zeca')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na sala' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/rooms/AB12/join',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ nick: 'Zeca', color: PLAYER_COLORS[0], face: 'micah-05' }),
        })
      )
    })
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1))
  })

  it('mostra mensagem de erro quando a resposta não é ok', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Nick já em uso' }),
    })

    render(<JoinForm roomCode="AB12" />)
    await userEvent.type(screen.getByPlaceholderText('Seu nome'), 'Zeca')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na sala' }))

    await waitFor(() => {
      expect(screen.getByText('Nick já em uso')).toBeInTheDocument()
    })
    expect(refresh).not.toHaveBeenCalled()
  })
})
