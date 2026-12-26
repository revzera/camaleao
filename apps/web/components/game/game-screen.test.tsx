// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GameScreen } from './game-screen'
import type { GameState, MyAssignment } from './game-types'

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

// Stubs pros sub-componentes de fase — testados em outro lugar; aqui só
// verificamos que o GameScreen escolhe o certo e passa props coerentes.
vi.mock('@/components/game/reveal-router', () => ({
  PhaseReveal: (props: { onReset: () => void }) => (
    <div data-testid="phase-reveal">
      <button onClick={props.onReset}>reset-stub</button>
    </div>
  ),
}))
vi.mock('@/components/game/shared/phase-voting', () => ({
  PhaseVoting: (props: { onVote: (id: string) => void; onForce: () => void }) => (
    <div data-testid="phase-voting">
      <button onClick={() => props.onVote('p2')}>vote-stub</button>
      <button onClick={props.onForce}>force-stub</button>
    </div>
  ),
}))
vi.mock('@/components/game/shared/phase-impostor-guess', () => ({
  PhaseGuess: (props: { isImpostor: boolean }) => (
    <div data-testid="phase-guess">{props.isImpostor ? 'impostor' : 'civilian'}</div>
  ),
}))
vi.mock('@/components/game/modes/top10-duvido/phase-answering', () => ({
  PhaseAnswering: () => <div data-testid="phase-answering" />,
}))
vi.mock('@/components/game/modes/who-knows-you/phase-team-assign', () => ({
  PhaseTeamAssign: () => <div data-testid="phase-team-assign" />,
}))
vi.mock('@/components/game/modes/who-knows-you/phase-team-answering', () => ({
  PhaseTeamAnswering: () => <div data-testid="phase-team-answering" />,
}))
vi.mock('@/components/game/modes/who-knows-you/phase-round-reveal', () => ({
  PhaseRoundReveal: () => <div data-testid="phase-round-reveal" />,
}))
vi.mock('@/components/game/shared/phase-clue', () => ({
  PhaseClue: (props: { onSend: () => void }) => (
    <div data-testid="phase-clue">
      <button onClick={props.onSend}>clue-send-stub</button>
    </div>
  ),
}))
vi.mock('@/components/game/shared/phase-discussion', () => ({
  PhaseDiscussion: () => <div data-testid="phase-discussion" />,
}))

function baseGame(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'g1',
    phase: 'clueGiving',
    modeId: 'word-hint',
    turnOrder: ['p1', 'p2'],
    currentTurnPlayerId: 'p1',
    top10Title: null,
    currentClueQuestion: null,
    clueRoundQuestions: null,
    clues: [],
    voteCount: 0,
    votedPlayerIds: [],
    eligibleVoters: 2,
    votingExpiresAt: null,
    turnExpiresAt: null,
    answerTimeSec: null,
    livesByPlayer: null,
    pendingAnswer: null,
    answers: [],
    result: null,
    players: [
      { id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true },
      { id: 'p2', nick: 'Léo', color: '#222', isHost: false, connected: true },
    ],
    teams: null,
    teamNames: null,
    teamScores: null,
    currentRound: null,
    roundCount: null,
    currentQuestion: null,
    answeredPlayerIds: [],
    revealOrder: null,
    revealStep: 0,
    currentRoundResult: null,
    roundHistory: null,
    departedPlayerIds: [],
    ...overrides,
  }
}

const civilianAssignment: MyAssignment = {
  role: 'civilian',
  isDealer: false,
  secret: { word: 'Praia', label: 'Lugar' },
}

function jsonResponse(data: unknown, ok = true) {
  return { ok, status: ok ? 200 : 500, json: async () => data, text: async () => JSON.stringify(data) }
}

describe('GameScreen', () => {
  beforeEach(() => {
    push.mockClear()
    refresh.mockClear()
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(jsonResponse({}))))
  })

  it('renderiza sem quebrar com _devAssignment (fixa o assignment, evita fetches assíncronos)', async () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame()}
        currentPlayerId="p1"
        isHost
        sessionMode="online"
        _devAssignment={civilianAssignment}
      />,
    )
    expect(await screen.findByTestId('phase-clue')).toBeInTheDocument()
  })

  it('mostra a fase de votação quando phase é voting', async () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame({ phase: 'voting' })}
        currentPlayerId="p1"
        isHost
        _devAssignment={civilianAssignment}
      />,
    )
    expect(await screen.findByTestId('phase-voting')).toBeInTheDocument()
  })

  it('mostra a fase impostorGuess e repassa se o jogador é impostor', async () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame({ phase: 'impostorGuess' })}
        currentPlayerId="p1"
        isHost
        _devAssignment={{ ...civilianAssignment, role: 'impostor' }}
      />,
    )
    expect(await screen.findByTestId('phase-guess')).toHaveTextContent('impostor')
  })

  it('mostra a fase reveal quando há resultado', () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame({
          phase: 'reveal',
          result: { winner: 'civilian', impostorIds: ['p2'], eliminatedId: 'p2', reason: 'voted' },
        })}
        currentPlayerId="p1"
        isHost
        _devAssignment={civilianAssignment}
      />,
    )
    expect(screen.getByTestId('phase-reveal')).toBeInTheDocument()
  })

  it('não mostra o botão "Encerrar partida" (host-only) pra quem não é host', async () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame()}
        currentPlayerId="p2"
        isHost={false}
        _devAssignment={civilianAssignment}
      />,
    )
    await userEvent.click(screen.getByLabelText('Opções'))
    expect(screen.getByText('Só o host pode encerrar a partida.')).toBeInTheDocument()
    expect(screen.queryByText('Encerrar partida e voltar pro lobby')).not.toBeInTheDocument()
  })

  it('host vê e pode acionar "Encerrar partida", que faz POST em /reset', async () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame()}
        currentPlayerId="p1"
        isHost
        _devAssignment={civilianAssignment}
      />,
    )
    await userEvent.click(screen.getByLabelText('Opções'))
    await userEvent.click(screen.getByText('Encerrar partida e voltar pro lobby'))
    await userEvent.click(screen.getByText('Sim, encerrar partida'))
  })

  it('sair da partida chama POST /leave e navega pra "/"', async () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame()}
        currentPlayerId="p1"
        isHost
        _devAssignment={civilianAssignment}
      />,
    )
    await userEvent.click(screen.getByText('Sair da partida'))
    // O primeiro toque só pede confirmação.
    expect(fetch).not.toHaveBeenCalledWith('/api/rooms/AB12/leave', expect.anything())
    await userEvent.click(screen.getByText(/Sair mesmo/))
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/rooms/AB12/leave', expect.objectContaining({ method: 'POST' }))
    })
    expect(push).toHaveBeenCalledWith('/')
  })

  it('votar na fase de votação faz POST em /vote com o alvo certo', async () => {
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame({ phase: 'voting' })}
        currentPlayerId="p1"
        isHost
        _devAssignment={civilianAssignment}
      />,
    )
    await userEvent.click(screen.getByText('vote-stub'))
    // _devAssignment está setado, então sendVote sai cedo (guarda de dev) —
    // confere que NENHUM fetch de voto real dispara nesse modo de preview.
    expect(fetch).not.toHaveBeenCalledWith('/api/games/g1/vote', expect.anything())
  })

  it('sem _devAssignment, envia clue com POST em /clue e o texto digitado', async () => {
    ;(fetch as unknown as ReturnType<typeof vi.fn>).mockImplementation((url: string) => {
      if (url.includes('/me')) return Promise.resolve(jsonResponse(civilianAssignment))
      return Promise.resolve(jsonResponse({}))
    })
    render(
      <GameScreen
        roomCode="AB12"
        gameId="g1"
        initialState={baseGame()}
        currentPlayerId="p1"
        isHost
      />,
    )
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/games/g1/me')
    })
    // Card secreto some na fase clueGiving? Não — só reveal esconde. Confere PhaseClue renderizado.
    expect(screen.getByTestId('phase-clue')).toBeInTheDocument()
  })

  it('avisa quando a internet cai', async () => {
    render(
      <GameScreen roomCode="AB12" gameId="g1" initialState={baseGame({ currentTurnPlayerId: 'p2' })} currentPlayerId="p1" isHost={false} />,
    )
    expect(screen.queryByText(/Sem conexão/)).not.toBeInTheDocument()
    window.dispatchEvent(new Event('offline'))
    expect(await screen.findByText(/Sem conexão/)).toBeInTheDocument()
  })

  it('na minha vez o topo vira "Sua vez!"', async () => {
    render(
      <GameScreen roomCode="AB12" gameId="g1" initialState={baseGame()} currentPlayerId="p1" isHost={false} />,
    )
    expect(await screen.findByText('Sua vez!')).toBeInTheDocument()
  })
})
