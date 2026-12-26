// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAblyEvent } from '@/lib/realtime/client'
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
      />,
    )
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/games/g1/others')
    })
    expect(screen.getByText('Acho que sei quem eu sou!')).toBeInTheDocument()
  })

  it('mostra botão de "Encerrar e revelar" só para o host', async () => {
    const { rerender } = render(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost={false} onAdvance={vi.fn()} loading={false} />,
    )
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(screen.queryByText('Encerrar e revelar')).not.toBeInTheDocument()

    rerender(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost onAdvance={vi.fn()} loading={false} />,
    )
    expect(screen.getByText('Encerrar e revelar')).toBeInTheDocument()
  })

  it('host confirma e chama onAdvance', async () => {
    const onAdvance = vi.fn()
    render(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost onAdvance={onAdvance} loading={false} />,
    )
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    await userEvent.click(screen.getByText('Encerrar e revelar'))
    await userEvent.click(screen.getByText('Sim, encerrar e revelar'))
    expect(onAdvance).toHaveBeenCalledTimes(1)
  })

  it('abre o palpite e envia POST com o texto digitado', async () => {
    render(
      <WhoAmIMainScreen gameId="g1" roomCode="AB12" isHost={false} onAdvance={vi.fn()} loading={false} />,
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

describe('a carta na testa', () => {
  const me = { nick: 'Léo', color: '#222222' }
  const others = [{ playerId: 'p1', nick: 'Ana', color: '#111111', character: 'Batman', image: null, solved: false }]
  function setup(correct: boolean, onTv = false) {
    let solved = false
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.includes('/others')) return jsonResponse({ others })
      if (url.includes('/guess-status')) return jsonResponse({ attempts: 1, solved, solvedOrder: solved ? 1 : null, solvedCount: 0, ...(solved ? { character: 'Superman', image: null } : {}) })
      if (url.includes('/character-guess')) { solved = correct; return jsonResponse({ correct, attempts: 1 }) }
      return jsonResponse({ text: '' })
    }))
    return render(<WhoAmIMainScreen gameId="g1" roomCode="AB12" me={me} isHost={false} onAdvance={vi.fn()} loading={false} onTv={onTv} />)
  }
  async function guess() {
    await userEvent.click(await screen.findByText('Acho que sei quem eu sou!'))
    await userEvent.type(screen.getByPlaceholderText('Ex: Sherlock Holmes'), 'super')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar palpite' }))
  }
  const attempt = (data: object) => act(async () => {
    const calls = vi.mocked(useAblyEvent).mock.calls.filter((c) => c[1] === 'guess:attempt')
    calls.at(-1)![2]({ id: 'm1', data } as never)
  })

  it('acertou: vira no celular de quem acertou, sem tapar toque', async () => {
    const { container } = setup(true)
    await guess()
    await waitFor(() => expect(container.querySelector('.tst-show')).toHaveTextContent(/Você descobriu!.*Superman/))
  })
  it('errou: nada de carta, só o campo dizendo não', async () => {
    const { container } = setup(false)
    await guess()
    await screen.findByRole('alert')
    expect(container.querySelector('.tst')).toBeNull()
    expect(container.querySelector('.who-guess')).toHaveClass('is-no-1')
  })
  it('no celular dos outros a carta só vem no acerto, e nunca a da própria pessoa', async () => {
    const { container } = setup(false)
    await waitFor(() => expect(screen.getByText('Ana')).toBeInTheDocument())
    await attempt({ playerId: 'p1', nick: 'Ana', color: '#111111', correct: false })
    expect(container.querySelector('.tst')).toBeNull()
    expect(container).not.toHaveTextContent('Batman')
    await attempt({ playerId: 'p1', nick: 'Ana', color: '#111111', correct: true })
    expect(container.querySelector('.tst')).toHaveTextContent('Batman')
    expect(container).not.toHaveTextContent('Superman')
  })
  it('com a TV ligada o aviso fica só na TV', async () => {
    const { container } = setup(false, true)
    await waitFor(() => expect(screen.getByText('Ana')).toBeInTheDocument())
    await attempt({ playerId: 'p1', nick: 'Ana', color: '#111111', correct: true })
    expect(container.querySelector('.tst')).toBeNull()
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

  it('no fim, a carta vira pra quem não descobriu ou acertou por último; com TV ou reabrindo, não', () => {
    const show = (me: string, fresh: boolean, list = characters) => {
      const { container, unmount } = render(<WhoAmIRevealView characters={list} currentPlayerId={me} isHost={false} onReset={vi.fn()} loading={false} fresh={fresh} />)
      const text = container.querySelector('.tst-show')?.textContent ?? null
      unmount()
      return text
    }
    expect(show('p2', true)).toMatch(/Você era.*Superman/)
    expect(show('p1', true)).toBeNull()
    expect(show('p2', false)).toBeNull()
    expect(show('p2', true, [characters[0], { ...characters[1], solved: true, solvedOrder: 2 }])).toMatch(/Você descobriu!.*Superman/)
  })
})
