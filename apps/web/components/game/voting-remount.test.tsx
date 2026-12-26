// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { GameScreen } from './game-screen'
import type { GameState } from './game-types'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }))
vi.mock('@/lib/realtime/client', () => ({ resetRealtime: vi.fn(), useAblyEvent: vi.fn(), useAblyPresenceSync: vi.fn() }))

const NOW = 1_800_000_000_000
const player = (i: number, nick: string) => ({ id: `p${i}`, nick, color: '#3A47A6', isHost: i === 0, connected: true })
const voting = (over: Record<string, unknown> = {}) => ({
  id: 'g', phase: 'voting', modeId: 'word-hint', turnOrder: ['p0', 'p1', 'p2'], currentTurnPlayerId: null, clues: [], answers: [], result: null,
  players: [player(0, 'Ana'), player(1, 'Bia'), player(2, 'Caio')], voteCount: 0, votedPlayerIds: [], eligibleVoters: 3,
  votingExpiresAt: NOW + 30_000, votingRound: 0, answeredPlayerIds: [], departedPlayerIds: [], ...over,
})
let server: Record<string, unknown>
/** Quanto a resposta demorou: é o que sobra do acerto de relógio. */
let lag = 0
const poll = () => act(async () => { await vi.advanceTimersByTimeAsync(6000) })

beforeEach(() => {
  vi.useFakeTimers({ now: NOW })
  server = voting()
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    const body = url.endsWith('/me') ? { role: 'civilian', isDealer: false, secret: { word: 'Praia' } }
      : /games\/g$/.test(url) ? { ...server, serverNow: Date.now() - lag } : {}
    return { ok: true, status: 200, json: async () => structuredClone(body), text: async () => JSON.stringify(body) }
  }))
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

it('a votação não remonta a cada consulta, só quando empata e reabre', async () => {
  render(<GameScreen roomCode="ABC234" gameId="g" initialState={voting() as unknown as GameState} currentPlayerId="p1" isHost={false} />)
  await act(async () => { await vi.dynamicImportSettled() })
  const title = () => screen.getByText('Quem é o impostor?')
  const first = title()
  for (const ms of [37, 112, 8]) {
    lag = ms
    await poll()
    expect(title()).toBe(first)
  }
  server = voting({ votingExpiresAt: Date.now() + 30_000, votingRound: 1 })
  await poll()
  expect(title()).not.toBe(first)
})
