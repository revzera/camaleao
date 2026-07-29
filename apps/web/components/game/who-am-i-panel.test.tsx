// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhaseCharacterAssign, WhoAmIMainScreen, WhoAmIRevealView } from './who-am-i-panel'

vi.mock('@/lib/realtime/client', () => ({
  useAblyEvent: vi.fn(),
  useAblyPresenceSync: vi.fn(),
}))

function jsonResponse(data: unknown, ok = true) {
  return { ok, json: async () => data }
}

describe('PhaseCharacterAssign — assignMethod: write', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('mostra tela de espera quando ainda não recebeu alvo pra escrever', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      jsonResponse({ assignMethod: 'write', myWriteTarget: null, pendingWriterCount: 2, totalToAssign: 3 }),
    )
    render(<PhaseCharacterAssign gameId="g1" roomCode="AB12" />)
    await waitFor(() => {
      expect(screen.getByText('Alguém está escolhendo seu personagem…')).toBeInTheDocument()
    })
  })

  it('mostra formulário pra escrever o personagem do alvo e envia POST', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      jsonResponse({
        assignMethod: 'write',
        myWriteTarget: { playerId: 'p2', nick: 'Léo' },
        pendingWriterCount: 1,
        totalToAssign: 3,
      }),
    )
    render(<PhaseCharacterAssign gameId="g1" roomCode="AB12" />)
    await waitFor(() => {
      expect(screen.getByText('Escreva um personagem pra Léo')).toBeInTheDocument()
    })

    await userEvent.type(screen.getByPlaceholderText('Ex: Sherlock Holmes'), 'Batman')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/games/g1/character-write',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ character: 'Batman' }),
        }),
      )
    })
  })
})

describe('PhaseCharacterAssign — assignMethod: vote', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('mostra tela de espera quando o jogador é o alvo da votação atual', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      jsonResponse({
        assignMethod: 'vote',
        isCurrentTarget: true,
        currentTargetNick: 'Você',
        candidateOptions: null,
        alreadyVoted: false,
        votedCount: 0,
        totalVoters: 3,
      }),
    )
    render(<PhaseCharacterAssign gameId="g1" roomCode="AB12" />)
    await waitFor(() => {
      expect(screen.getByText('O grupo está votando no seu personagem…')).toBeInTheDocument()
    })
  })

  it('permite escolher um candidato e votar, enviando o índice certo', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      jsonResponse({
        assignMethod: 'vote',
        isCurrentTarget: false,
        currentTargetNick: 'Léo',
        candidateOptions: [
          { name: 'Batman', image: '' },
          { name: 'Superman', image: '' },
        ],
        alreadyVoted: false,
        votedCount: 1,
        totalVoters: 3,
      }),
    )
    render(<PhaseCharacterAssign gameId="g1" roomCode="AB12" />)
    await waitFor(() => {
      expect(screen.getByText('Vote pra Léo')).toBeInTheDocument()
    })

    await userEvent.click(screen.getByText('Superman'))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar voto' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/games/g1/character-vote',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ candidateIndex: 1 }),
        }),
      )
    })
  })
})

describe('WhoAmIMainScreen', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn((url: string) => {
      if (url.includes('/others')) return Promise.resolve(jsonResponse({ others: [] }))
      if (url.includes('/guess-status')) return Promise.resolve(jsonResponse({ attempts: 0, solved: false, solvedOrder: null, solvedCount: 0 }))
      if (url.includes('/note')) return Promise.resolve(jsonResponse({ text: '' }))
      return Promise.resolve(jsonResponse({}))
    }))
  })

  it('renderiza sem quebrar e busca os personagens dos outros', async () => {
    render(
      <WhoAmIMainScreen
        gameId="g1"
        roomCode="AB12"
        isHost={false}
        onAdvance={vi.fn()}
        loading={false}
        myColor="#000"
      />,
    )
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/games/g1/others')
    })
    expect(screen.getByText('Acho que sei quem eu sou!')).toBeInTheDocument()
  })

  it('mostra botão de "Encerrar e revelar" só para o host', async () => {
    const { rerender } = render(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost={false} onAdvance={vi.fn()} loading={false} myColor="#000" />,
    )
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(screen.queryByText('Encerrar e revelar')).not.toBeInTheDocument()

    rerender(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost onAdvance={vi.fn()} loading={false} myColor="#000" />,
    )
    expect(screen.getByText('Encerrar e revelar')).toBeInTheDocument()
  })

  it('host confirma e chama onAdvance', async () => {
    const onAdvance = vi.fn()
    render(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost onAdvance={onAdvance} loading={false} myColor="#000" />,
    )
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    await userEvent.click(screen.getByText('Encerrar e revelar'))
    await userEvent.click(screen.getByText('Sim, encerrar e revelar'))
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })

  it('abre o palpite e envia POST com o texto digitado', async () => {
    render(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost={false} onAdvance={vi.fn()} loading={false} myColor="#000" />,
    )
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    await userEvent.click(screen.getByText('Acho que sei quem eu sou!'))
    await userEvent.type(screen.getByPlaceholderText('Ex: Sherlock Holmes'), 'Batman')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar palpite' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/games/g1/character-guess',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ guess: 'Batman' }),
        }),
      )
    })
  })
})

describe('WhoAmIRevealView', () => {
  const characters = [
    { playerId: 'p1', nick: 'Ana', color: '#111', character: 'Batman', image: null, note: 'sombrio', solved: true, solvedOrder: 1 },
    { playerId: 'p2', nick: 'Léo', color: '#222', character: 'Superman', image: null, note: '', solved: false, solvedOrder: null },
  ]

  it('lista todos os personagens revelados', () => {
    render(<WhoAmIRevealView characters={characters} currentPlayerId="p2" isHost={false} onReset={vi.fn()} loading={false} />)
    expect(screen.getByText('Batman')).toBeInTheDocument()
    expect(screen.getByText('Superman')).toBeInTheDocument()
    expect(screen.getByText('Não anotou nada dessa vez.')).toBeInTheDocument()
  })

  it('botão de jogar de novo só aparece para o host', () => {
    const { rerender } = render(
      <WhoAmIRevealView characters={characters} currentPlayerId="p2" isHost={false} onReset={vi.fn()} loading={false} />,
    )
    expect(screen.queryByText('Jogar de novo')).not.toBeInTheDocument()

    rerender(<WhoAmIRevealView characters={characters} currentPlayerId="p2" isHost onReset={vi.fn()} loading={false} />)
    expect(screen.getByText('Jogar de novo')).toBeInTheDocument()
  })
})
