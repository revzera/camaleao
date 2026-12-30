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
    // Quem não manda vê só o resumo dos ajustes.
    expect(screen.queryByText('Regra')).not.toBeInTheDocument()
    expect(screen.getByText(/regra “Pegou, perdeu”, 3 rodadas, 1 impostor/)).toBeInTheDocument()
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

  it('avisa quando o tema tem menos perguntas que o pedido', async () => {
    render(
      <LobbyRealtime
        roomCode="AB12"
        initialPlayers={players}
        initialStats={{}}
        currentPlayerId="p1"
        currentNick="Ana"
        isHost
        initialModeId="quem-sabe-mais"
        initialConfig={{ contentSource: 'library', category: 'espaço', rounds: 5 }}
      />,
    )
    expect(document.body.textContent).toContain('Espaço só tem 2 perguntas, então a partida vai ter 2.')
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

  const games = () => within(screen.getByRole('navigation', { name: 'Todos os jogos' }))

  it('convidado pede um jogo e desiste; se der erro, o pedido volta atrás', async () => {
    renderLobby(false)
    await userEvent.click(games().getByRole('button', { name: 'Bronexão' }))
    const want = screen.getByRole('button', { name: 'Quero esse' })
    await userEvent.click(want)
    expect(fetch).toHaveBeenCalledWith('/api/rooms/AB12/wish', expect.objectContaining({ body: JSON.stringify({ modeId: 'who-knows-you' }) }))
    expect(want).toHaveAttribute('aria-pressed', 'true')
    expect(games().getByRole('button', { name: 'Bronexão, Léo quer' })).toBeInTheDocument()
    await userEvent.click(want)
    expect(want).toHaveAttribute('aria-pressed', 'false')

    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ error: 'Jogo já em andamento' }, false) as never)
    await userEvent.click(want)
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Jogo já em andamento'))
    expect(want).toHaveAttribute('aria-pressed', 'false')
  })

  it('host vê quem quer cada jogo e abre a carta tocando no ícone', async () => {
    renderLobby(true)
    const wish = (playerId: string) => {
      const call = vi.mocked(useAblyEvent).mock.calls.filter((c) => c[1] === 'lobby:wish').at(-1)!
      act(() => call[2]({ data: { playerId, modeId: 'who-am-i' } } as never))
    }
    wish('p2')
    wish('p3')
    wish('saiu-da-sala')
    await userEvent.click(games().getByRole('button', { name: 'Quem Sou Eu?, Léo e Bia querem' }))
    await userEvent.click(screen.getByRole('button', { name: /Quem Sou Eu\?.*min.*Léo e Bia querem/ }))
    expect(games().getByRole('button', { name: /^Quem Sou Eu\?, jogo escolhido/ })).toBeInTheDocument()
  })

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

  const hostPicks = (modeId: string) => {
    const call = vi.mocked(useAblyEvent).mock.calls.filter((c) => c[1] === 'lobby:config-updated').at(-1)!
    act(() => call[2]({ data: { modeId } } as never))
  }

  it('convidado espia outro jogo e volta pro escolhido', async () => {
    renderLobby(false)
    expect(screen.getByText('Ana escolheu')).toBeInTheDocument()
    expect(games().getAllByRole('button')).toHaveLength(12)
    expect(screen.queryByRole('button', { name: 'Voltar pro escolhido' })).not.toBeInTheDocument()

    await userEvent.click(games().getByRole('button', { name: 'Bronexão' }))
    expect(games().getByRole('button', { name: 'Bronexão' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByText(/^Camaleão:/)).toBeInTheDocument()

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

  it('perdeu o aviso da troca de jogo: a atualização periódica traz', async () => {
    vi.useFakeTimers()
    try {
      renderLobby(false)
      vi.mocked(fetch).mockImplementation((async () => jsonResponse({ status: 'LOBBY', players, stats: {}, modeId: 'pistas', config: { pistasGoal: 70 } })) as never)
      await act(async () => { await vi.advanceTimersByTimeAsync(6100) })
      expect(games().getByRole('button', { name: 'Pistas, jogo escolhido' })).toHaveAttribute('aria-current', 'true')
      expect(screen.getByText(/com cartas de poder, 70 casas/)).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  describe('opções do Pistas', () => {
    const lobby = (sessionMode: 'local' | 'online', isHost = true, config: Record<string, unknown> = {}) => render(
      <LobbyRealtime
        roomCode="AB12" initialPlayers={players} initialStats={{}} currentPlayerId={isHost ? 'p1' : 'p2'} currentNick="x"
        isHost={isHost} initialSessionMode={sessionMode} initialModeId="pistas" initialConfig={config}
      />,
    )
    const startBody = async () => {
      await userEvent.click(screen.getByText('Começar com 3'))
      return waitFor(() => {
        const call = vi.mocked(fetch).mock.calls.find((c) => c[0] === '/api/rooms/AB12/start')
        return JSON.parse(String(call![1]!.body))
      })
    }

    it('padrões: na vez, com poder, 50 casas, e quem confere segue o tipo da sala', async () => {
      lobby('local')
      expect(screen.getByRole('button', { name: /Quem confere/ })).toHaveTextContent('Mediador')
      await userEvent.click(screen.getByRole('button', { name: /^Sessão/ }))
      await userEvent.click(screen.getByText('Online'))
      await waitFor(() => expect(screen.getByRole('button', { name: /Quem confere/ })).toHaveTextContent('App e galera'))
      expect(await startBody()).toMatchObject({ modeId: 'pistas', pistasGuess: 'vez', pistasJudge: 'app', pistasPowers: true, pistasGoal: 50 })
    })

    it('escolha do host sobrevive à troca do tipo da sala', async () => {
      lobby('local')
      await userEvent.click(screen.getByRole('button', { name: /Quem confere/ }))
      await userEvent.click(screen.getByText(/Um de vocês vê a resposta/))
      await userEvent.click(screen.getByRole('button', { name: /^Sessão/ }))
      await userEvent.click(screen.getByText('Online'))
      await userEvent.click(screen.getByRole('button', { name: /Quem chuta/ }))
      await userEvent.click(screen.getByText('Livre'))
      await userEvent.click(screen.getByRole('button', { name: /^Tabuleiro/ }))
      await userEvent.click(screen.getByText('30 casas'))
      expect(await startBody()).toMatchObject({ pistasGuess: 'livre', pistasJudge: 'mediador', pistasGoal: 30 })
    })

    it('convidado só lê o resumo', () => {
      lobby('online', false, { pistasPowers: false, pistasGoal: 70 })
      expect(screen.queryByRole('button', { name: /Quem confere/ })).toBeNull()
      expect(screen.getByText(/o app confere, sem cartas de poder, 70 casas/)).toBeInTheDocument()
    })
  })

  describe('opções do Na Medida', () => {
    const lobby = (count: number, isHost = true, config: Record<string, unknown> = {}) => render(
      <LobbyRealtime
        roomCode="AB12" initialPlayers={Array.from({ length: count }, (_, i) => ({ id: `p${i + 1}`, nick: `P${i + 1}`, color: '#111', isHost: i === 0, connected: true }))}
        initialStats={{}} currentPlayerId={isHost ? 'p1' : 'p2'} currentNick="x" isHost={isHost} initialModeId="na-medida" initialConfig={config}
      />,
    )
    it('o padrão segue o tanto de gente, e o host pode trocar', async () => {
      lobby(4)
      expect(screen.getByRole('button', { name: /^Tamanho/ })).toHaveTextContent('Duas voltas')
      await userEvent.click(screen.getByRole('button', { name: /^Tamanho/ }))
      expect(screen.queryByText('8 rodadas')).toBeNull()
      await userEvent.click(screen.getByText('Uma volta'))
      await userEvent.click(screen.getByText('Começar com 4'))
      await waitFor(() => {
        const call = vi.mocked(fetch).mock.calls.find((c) => c[0] === '/api/rooms/AB12/start')
        expect(JSON.parse(String(call![1]!.body))).toMatchObject({ modeId: 'na-medida', medidaStyle: 'situacao', medidaLength: 'uma' })
      })
    })
    it('com muita gente tem a partida de 8 rodadas', () => {
      lobby(12)
      expect(screen.getByRole('button', { name: /^Tamanho/ })).toHaveTextContent('8 rodadas')
    })
    it('convidado só lê o resumo', () => {
      lobby(5, false, { medidaLength: 'duas' })
      expect(screen.queryByRole('button', { name: /^Tamanho/ })).toBeNull()
      expect(screen.getByText(/duas voltas, 10 rodadas/)).toBeInTheDocument()
    })
  })

  describe('opções do Ranking Maluco', () => {
    it('o host escolhe de onde vêm as coisas, e isso vai pro servidor', async () => {
      render(
        <LobbyRealtime
          roomCode="AB12" initialPlayers={Array.from({ length: 5 }, (_, i) => ({ id: `p${i + 1}`, nick: `P${i + 1}`, color: '#111', isHost: i === 0, connected: true }))}
          initialStats={{}} currentPlayerId="p1" currentNick="x" isHost initialModeId="ranking-maluco" initialConfig={{}}
        />,
      )
      await userEvent.click(screen.getByRole('button', { name: /^As cinco coisas/ }))
      await userEvent.click(screen.getByText('A galera escreve'))
      await userEvent.click(screen.getByText('Começar com 5'))
      await waitFor(() => {
        const call = vi.mocked(fetch).mock.calls.find((c) => c[0] === '/api/rooms/AB12/start')
        expect(JSON.parse(String(call![1]!.body))).toMatchObject({ modeId: 'ranking-maluco', rankStyle: 'escritas', rankLength: 'uma' })
      })
    })
  })

  describe('opções do Stop', () => {
    const body = (url: string) => JSON.parse(String(vi.mocked(fetch).mock.calls.findLast((c) => c[0] === url)![1]!.body))
    it('o host tira, escreve e soma temas, e isso vai pro servidor', async () => {
      render(
        <LobbyRealtime
          roomCode="AB12" initialPlayers={Array.from({ length: 3 }, (_, i) => ({ id: `p${i + 1}`, nick: `P${i + 1}`, color: '#111', isHost: i === 0, connected: true }))}
          initialStats={{}} currentPlayerId="p1" currentNick="x" isHost initialModeId="stop" initialConfig={{ stopRounds: 3 }}
        />,
      )
      await userEvent.click(screen.getByRole('button', { name: /^Temas/ }))
      const sheet = within(screen.getByText('Usar 8 temas').closest<HTMLElement>('[role=dialog]')!)
      await userEvent.click(sheet.getByRole('button', { name: 'Lugar' }))
      await userEvent.type(sheet.getByLabelText('Escreva um tema seu'), 'comida{Enter}')
      expect(sheet.getByRole('status')).toHaveTextContent('já está na lista')
      await userEvent.clear(sheet.getByLabelText('Escreva um tema seu'))
      await userEvent.type(sheet.getByLabelText('Escreva um tema seu'), 'Coisa azul{Enter}')
      expect(sheet.getByRole('button', { name: 'Coisa azul' })).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(sheet.getByText('Usar 8 temas'))
      await userEvent.click(screen.getByText('Começar com 3'))
      await waitFor(() => {
        const sent = body('/api/rooms/AB12/start')
        expect(sent).toMatchObject({ modeId: 'stop', stopRounds: 3, stopTimeSec: 90 })
        expect(sent.stopThemes).toContain('Coisa azul')
        expect(sent.stopThemes).not.toContain('Lugar')
      })
    })
  })

  describe('trocar o host', () => {
    const lobby = (me: string, isHost: boolean, hostAsks: Record<string, number> = {}, people = players) => (
      <LobbyRealtime roomCode="AB12" initialPlayers={people} initialStats={{}} currentPlayerId={me} currentNick="x" isHost={isHost} initialConfig={{ hostAsks }} />
    )
    const posted = (path: string) => vi.mocked(fetch).mock.calls.filter(([url]) => String(url).endsWith(path)).map(([, init]) => JSON.parse(String(init!.body)))

    it('o host toca no rosto, confirma e só então a coroa passa', async () => {
      render(lobby('p1', true))
      await userEvent.click(screen.getByRole('button', { name: 'Opções de Léo' }))
      await userEvent.click(screen.getByText('Passar o host'))
      expect(posted('/transfer-host')).toEqual([])
      await userEvent.click(screen.getByText('Passar pra Léo'))
      expect(posted('/transfer-host')).toEqual([{ toPlayerId: 'p2' }])
    })

    it('o pedido mais antigo aparece pro host; o de quem saiu não', async () => {
      render(lobby('p1', true, { sumiu: 1, p3: 5, p2: 9 }))
      expect(screen.getByRole('alert')).toHaveTextContent('Bia quer ser o host')
      await userEvent.click(screen.getByText('Agora não'))
      expect(posted('/host-request')).toEqual([{ action: 'refuse', playerId: 'p3' }])
      expect(screen.getByRole('alert')).toHaveTextContent('Léo quer ser o host')
    })

    it('o convidado pede e desiste', async () => {
      render(lobby('p2', false))
      await userEvent.click(screen.getByText('Quero ser o host'))
      await userEvent.click(screen.getByText('Pedido enviado. Desistir?'))
      expect(posted('/host-request')).toEqual([{ action: 'ask' }, { action: 'cancel' }])
    })

    it('quando a coroa muda, a tela vira a de host na hora, com aviso', () => {
      render(lobby('p2', false))
      const handler = vi.mocked(useAblyEvent).mock.calls.filter(([, name]) => name === 'host:transferred').at(-1)![2]
      act(() => handler({ data: { newHostId: 'p2' } } as never))
      expect(screen.getByText('Agora você é o host')).toBeInTheDocument()
      expect(screen.getByText('Começar com 3')).toBeInTheDocument()
      expect(screen.queryByText('Quero ser o host')).not.toBeInTheDocument()
    })
  })
})
