import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame, advancePhase, getPublicGameState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/team-answer`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/team-answer', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('membro do time responde com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id) // teamAssign -> teamAnswering

    const state = await getPublicGameState(game.id)
    const question = state!.currentQuestion!
    const myTeamId = Object.keys(state!.teams!).find((t) => state!.teams![t].some((m) => m.playerId === players[0].id))!
    const teammateIds = state!.teams![myTeamId].map((m) => m.playerId)
    setSessionPlayer(players[0].id)

    const value = question.type === 'player' ? teammateIds[0] : 'resposta de teste'
    const res = await call(game.id, { value })
    expect(res.status).toBe(200)
  })

  it('resposta vazia: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { value: '' })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    setSessionPlayer(null)

    const res = await call(game.id, { value: 'x' })
    expect(res.status).toBe(401)
  })
})
