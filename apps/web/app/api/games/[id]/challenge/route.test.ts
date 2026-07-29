import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame, submitAnswer, getPublicGameState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/challenge`, undefined)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/challenge', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('duvida com sucesso de uma resposta pendente', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    const state = await getPublicGameState(game.id)
    const answerer = state!.currentTurnPlayerId!
    await submitAnswer(game.id, answerer, 'blefe qualquer xyz')
    const challenger = players.find((p) => p.id !== answerer)!.id
    setSessionPlayer(challenger)

    const res = await call(game.id)
    expect(res.status).toBe(200)
  })

  it('sem resposta pendente: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    setSessionPlayer(players[0].id)

    const res = await call(game.id)
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    setSessionPlayer(null)

    const res = await call(game.id)
    expect(res.status).toBe(401)
  })
})
