import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame, advancePhase, submitTeamAnswer, getPublicGameState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/skip-team-answer`, undefined)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

function answerFor(question: { type: string }, teamIds: string[]): string {
  return question.type === 'player' ? teamIds[0] : 'resposta de teste'
}

describe('POST /api/games/[id]/skip-team-answer', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('host pula quem falta responder', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id)

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const question = state!.currentQuestion!
    const teamA = state!.teams![teamIds[0]]
    const teamAIds = teamA.map((m) => m.playerId)
    await submitTeamAnswer(game.id, teamA[0].playerId, answerFor(question, teamAIds))

    setSessionPlayer(players[0].id)
    const res = await call(game.id)
    expect(res.status).toBe(200)
  })

  it('não-host: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id)
    setSessionPlayer(players[1].id)

    const res = await call(game.id)
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    setSessionPlayer(null)

    const res = await call(game.id)
    expect(res.status).toBe(401)
  })
})
