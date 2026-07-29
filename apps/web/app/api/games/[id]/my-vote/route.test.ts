import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame, advancePhase, submitVote } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '@/lib/game/testing/db-helpers'
import { GET } from './route'

function call(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/my-vote`, undefined, 'GET')
  return GET(req, { params: Promise.resolve({ id: gameId }) })
}

describe('GET /api/games/[id]/my-vote', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('retorna null antes de votar, e o alvo depois de votar', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id)
    setSessionPlayer(players[0].id)

    const before = await call(game.id)
    expect((await before.json()).targetId).toBeNull()

    await submitVote(game.id, players[0].id, players[1].id)
    const after = await call(game.id)
    expect((await after.json()).targetId).toBe(players[1].id)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(null)

    const res = await call(game.id)
    expect(res.status).toBe(401)
  })
})
