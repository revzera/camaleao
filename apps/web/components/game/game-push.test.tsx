// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const handlers = vi.hoisted(() => ({} as Record<string, (msg: unknown) => void>))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }))
vi.mock('@/lib/realtime/client', () => ({
  resetRealtime: vi.fn(), useAblyPresenceSync: vi.fn(),
  useAblyEvent: (_: string, event: string, fn: (msg: unknown) => void) => { handlers[event] = fn },
}))
vi.mock('@/components/game/mode-screens', () => {
  const Stub = () => null
  const names = ['PhaseCharacterAssign', 'WhoAmIMainScreen', 'PhaseCardVoting', 'PhaseCardReveal', 'PhasePistas', 'PhaseFiada', 'PhaseMedida', 'PhaseGuess', 'PhaseAnswering', 'PhaseTeamAssign', 'PhaseTeamAnswering', 'PhaseRoundReveal', 'PhaseClue', 'PhaseDiscussion', 'PhaseGuessing', 'PhaseBetting', 'PhaseQsmRoundReveal', 'OncaRevealView', 'PistasRevealView', 'FiadaRevealView', 'MedidaRevealView', 'Top10RevealView', 'WhoKnowsYouRevealView', 'QuemSabeMaisRevealView', 'ImpostorRevealView', 'WhoAmIRevealView']
  return {
    ...Object.fromEntries(names.map((n) => [n, Stub])), preloadMode: vi.fn(),
    PhaseVoting: ({ game }: { game: { voteCount: number } }) => <p>{game.voteCount} votos</p>,
  }
})

import { GameScreen } from './game-screen'
import type { GameState } from './game-types'

const game = (voteCount: number, asOf: number, id = 'g1') => ({
  id, phase: 'voting', modeId: 'word-hint', turnOrder: ['p1', 'p2'], clues: [], answers: [], voteCount, votedPlayerIds: [], eligibleVoters: 2,
  votingExpiresAt: null, turnExpiresAt: null, currentTurnPlayerId: null, result: null, departedPlayerIds: [], asOf, serverNow: asOf,
  players: [{ id: 'p1', nick: 'Ana', color: '#111', isHost: true, connected: true }, { id: 'p2', nick: 'Bia', color: '#222', isHost: false, connected: true }],
}) as unknown as GameState

let polls = 0
let answer: GameState
beforeEach(() => {
  polls = 0; answer = game(0, 1)
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url === '/api/games/g1') { polls++; return new Response(JSON.stringify(answer)) }
    return new Response(JSON.stringify(url.endsWith('/me') ? { role: 'civilian', secret: {} } : {}))
  }))
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const news = (state?: GameState) => act(async () => { handlers['vote:cast']({ data: { gameId: 'g1', state } }) })
async function open() {
  render(<GameScreen roomCode="ABC123" gameId="g1" initialState={game(0, 0)} currentPlayerId="p1" isHost sessionMode="online" />)
  await screen.findByText('0 votos')
}

it('a novidade do aviso aparece sem nenhuma consulta', async () => {
  await open()
  await news(game(1, 10))
  expect(screen.getByText('1 votos')).toBeTruthy()
  expect(polls).toBe(0)
})

it('aviso atrasado não volta a tela no tempo: confere no servidor', async () => {
  await open()
  await news(game(2, 20))
  answer = game(2, 30)
  await news(game(1, 10))
  expect(screen.getByText('2 votos')).toBeTruthy()
  expect(polls).toBe(1)
})

it('aviso sem a partida, ou de outra partida, consulta como antes', async () => {
  await open()
  answer = game(1, 10)
  await news()
  expect(await screen.findByText('1 votos')).toBeTruthy()
  await news(game(9, 99, 'outra'))
  expect(screen.queryByText('9 votos')).toBeNull()
  expect(polls).toBe(2)
})
