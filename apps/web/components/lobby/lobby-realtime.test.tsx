// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAblyEvent } from '@/lib/realtime/client'
import { LobbyRealtime } from './lobby-realtime'

const push = vi.fn()
const refresh = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh }),
}))

vi.mock('@/lib/realtime/client', () => ({
  resetRealtime: vi.fn(),
  useAblyEvent: vi.fn(),
  useAblyPresenceSync: vi.fn(),
}))

const players = [
  { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
  { id: 'p2', nick: 'Léo', color: '#222', isHost: false, connected: true },
  { id: 'p3', nick: 'Bia', color: '#333', isHost: false, connected: true },
]

function jsonResponse(data: unknown, ok = true) {
  return { ok, json: async () => data }
}

describe('LobbyRealtime', () => {
  beforeEach(() => {
    push.mockClear()
    refresh.mockClear()
    localStorage.clear()
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('/api/top10-lists')) return Promise.resolve(jsonResponse([]))
        // GET /api/rooms/{code} — usado pelo refetch (rede de segurança e
        // após ações como kick). Sempre devolve um roster válido pra evitar
        // que o componente sete players/stats undefined num efeito async.
        if (url.match(/\/api\/rooms\/[^/]+$/)) {
          return Promise.resolve(jsonResponse({ status: 'LOBBY', players, stats: {} }))
        }
        return Promise.resolve(jsonResponse({}))
      }),
    )
  })

  it('renderiza a sala, o roster e o botão de começar pro host', () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
      />,
    )
    expect(screen.getByText('AB12')).toBeInTheDocument()
    expect(screen.getByText('Você')).toBeInTheDocument()
    expect(screen.getByText('Léo')).toBeInTheDocument()
    expect(screen.getByText('Começar com 3')).toBeInTheDocument()
  })

  it('jogador não-host não vê o botão de começar nem pode abrir os ajustes', () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p2"
        currentNick="Léo"
        isHost={false}
      />,
    )
    expect(screen.queryByText(/Começar com/)).not.toBeInTheDocument()
    expect(screen.getByText('Esperando Ana começar')).toBeInTheDocument()
    // Setting rows renderizadas como <button disabled> pra não-host
    const ruleRow = screen.getByText('Regra').closest('button')
    expect(ruleRow).toBeDisabled()
  })

  it('host consegue abrir o sheet de regra e trocar a regra de vitória', async () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
      />,
    )
    const ruleRow = screen.getByText('Regra').closest('button')!
    expect(ruleRow).toHaveTextContent('Pegou, perdeu')
    await userEvent.click(ruleRow)
    // Sheet.tsx sempre renderiza o conteúdo no DOM (visibilidade é via CSS
    // transform), então usamos getAllByText — a opção da lista + o valor
    // atual do SettingRow podem coexistir.
    const options = screen.getAllByText('Passou batido')
    await userEvent.click(options[options.length - 1])
    // o valor exibido no SettingRow "Regra" muda pra refletir a escolha
    await waitFor(() => {
      expect(ruleRow).toHaveTextContent('Passou batido')
    })
  })

  it('não-host não consegue trocar de regra (botão desabilitado, clique não muda o valor)', async () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p2"
        currentNick="Léo"
        isHost={false}
      />,
    )
    const ruleRow = screen.getByText('Regra').closest('button')!
    expect(ruleRow).toBeDisabled()
    expect(ruleRow).toHaveTextContent('Pegou, perdeu')
    await userEvent.click(ruleRow)
    expect(ruleRow).toHaveTextContent('Pegou, perdeu')
  })

  it('host inicia a partida via POST /start com o payload do modo selecionado', async () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
      />,
    )
    await userEvent.click(screen.getByText('Começar com 3'))
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/rooms/AB12/start',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }),
      )
    })
    const call = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.find(
      (c) => c[0] === '/api/rooms/AB12/start',
    )
    const body = JSON.parse(call![1].body)
    expect(body.modeId).toBe('word-hint')
  })

  it('host remove um jogador tocando nele e confirmando', async () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
      />,
    )
    await userEvent.click(screen.getByLabelText('Opções de Léo'))
    expect(fetch).not.toHaveBeenCalledWith('/api/rooms/AB12/kick', expect.anything())
    await userEvent.click(screen.getByRole('button', { name: 'Remover Léo da sala' }))
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/rooms/AB12/kick',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ targetPlayerId: 'p2' }),
        }),
      )
    })
  })

  it('sair da sala chama POST /leave e navega pra "/"', async () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
      />,
    )
    await userEvent.click(screen.getByText('Sair da sala'))
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/rooms/AB12/leave', expect.objectContaining({ method: 'POST' }))
    })
    expect(push).toHaveBeenCalledWith('/')
  })

  it('só o host consegue mudar o modo de sessão (Presencial/Online)', async () => {
    const { unmount } = render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p2"
        currentNick="Léo"
        isHost={false}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /^Sessão/ }))
    expect(screen.getByText('Só o host pode mudar a sessão.')).toBeInTheDocument()
    unmount()

    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /^Sessão/ }))
    expect(screen.queryByText('Só o host pode mudar a sessão.')).not.toBeInTheDocument()
    await userEvent.click(screen.getByText('Online'))
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/rooms/AB12/session-mode',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ sessionMode: 'online' }),
        }),
      )
    })
  })

  it('impede iniciar a partida abaixo do mínimo de jogadores do modo', () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={[players[0], players[1]]}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
      />,
    )
    // word-hint exige mínimo de 3 jogadores
    expect(screen.getByText('Falta 1 pessoa')).toBeInTheDocument()
    const startBtn = screen.getByText('Falta 1 pessoa').closest('button')
    expect(startBtn).toBeDisabled()
  })

  const renderLobby = (isHost: boolean, count = 3) =>
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players.slice(0, count)}
        initialStats={{}}
        currentPlayerId={isHost ? 'p1' : 'p2'}
        currentNick={isHost ? 'Ana' : 'Léo'}
        isHost={isHost}
      />,
    )

  it('host troca de jogo pela lista e o cartão do jogo da vez muda', async () => {
    renderLobby(true)
    await userEvent.click(screen.getByRole('button', { name: 'Trocar jogo' }))
    await userEvent.click(screen.getByRole('button', { name: /Impostor Disfarçado.*Um nome/ }))
    await userEvent.click(screen.getByText('Começar com 3'))
    await waitFor(() => {
      const call = vi.mocked(fetch).mock.calls.find((c) => c[0] === '/api/rooms/AB12/start')
      expect(JSON.parse(String(call![1]!.body)).modeId).toBe('hidden-name')
    })
  })

  it('convidado vê o jogo da vez, mas não troca nem remove ninguém', () => {
    renderLobby(false)
    expect(screen.queryByRole('button', { name: 'Trocar jogo' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Como joga' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/^Opções de/)).not.toBeInTheDocument()
  })

  const games = () => within(screen.getByRole('navigation', { name: 'Todos os jogos' }))
  const hostPicks = (modeId: string) => {
    const call = vi.mocked(useAblyEvent).mock.calls.filter((c) => c[1] === 'lobby:config-updated').at(-1)!
    act(() => call[2]({ data: { modeId } } as never))
  }

  it('convidado espia outro jogo e volta pro escolhido', async () => {
    renderLobby(false)
    expect(screen.getByText('Ana escolheu')).toBeInTheDocument()
    expect(games().getAllByRole('button')).toHaveLength(7)
    expect(screen.queryByRole('button', { name: 'Voltar pro escolhido' })).not.toBeInTheDocument()

    await userEvent.click(games().getByRole('button', { name: 'Bronexão' }))
    expect(games().getByRole('button', { name: 'Bronexão' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByText(/^Ajustes: Camaleão/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Voltar pro escolhido' }))
    expect(games().getByRole('button', { name: /jogo escolhido/ })).toHaveAttribute('aria-current', 'true')
  })

  it('host troca de jogo: quem acompanha vai junto, quem está espiando só recebe o aviso', async () => {
    renderLobby(false)
    hostPicks('who-am-i')
    expect(games().getByRole('button', { name: 'Quem Sou Eu?, jogo escolhido' })).toHaveAttribute('aria-current', 'true')
    expect(screen.queryByText(/trocou pra/)).not.toBeInTheDocument()

    await userEvent.click(games().getByRole('button', { name: 'Bronexão' }))
    hostPicks('amigo-da-onca')
    expect(games().getByRole('button', { name: 'Bronexão' })).toHaveAttribute('aria-current', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Ana trocou pra Amigo da Onça' }))
    expect(games().getByRole('button', { name: 'Amigo da Onça, jogo escolhido' })).toHaveAttribute('aria-current', 'true')
    expect(screen.queryByText(/trocou pra/)).not.toBeInTheDocument()
  })
})
