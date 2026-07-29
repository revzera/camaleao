import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame, getPublicGameState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/answer`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/answer', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('quem está na vez responde com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    const state = await getPublicGameState(game.id)
    setSessionPlayer(state!.currentTurnPlayerId!)

    const res = await call(game.id, { text: 'uma resposta qualquer' })
    expect(res.status).toBe(200)
  })

  it('fora de vez: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    const state = await getPublicGameState(game.id)
    const notCurrent = players.find((p) => p.id !== state!.currentTurnPlayerId)!
    setSessionPlayer(notCurrent.id)

    const res = await call(game.id, { text: 'fora de vez' })
    expect(res.status).toBe(400)
  })

  it('texto vazio: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { text: '' })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    setSessionPlayer(null)

    const res = await call(game.id, { text: 'qualquer' })
    expect(res.status).toBe(401)
  })
})
