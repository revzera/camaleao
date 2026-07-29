import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame, getPublicGameState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/rename-team`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/rename-team', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('membro do time renomeia com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const myTeamId = teamIds.find((t) => state!.teams![t].some((m) => m.playerId === players[0].id))!
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { teamId: myTeamId, name: 'Os Invencíveis' })
    expect(res.status).toBe(200)
  })

  it('nome vazio: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { teamId: teamIds[0], name: '' })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    setSessionPlayer(null)

    const res = await call(game.id, { teamId: 'team-1', name: 'Nome' })
    expect(res.status).toBe(401)
  })
})
