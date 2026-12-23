import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame, advancePhase, submitTeamAnswer, getPublicGameState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body?: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/advance-reveal`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

function answerFor(question: { type: string }, teamIds: string[]): string {
  return question.type === 'player' ? teamIds[0] : 'resposta de teste'
}

describe('POST /api/games/[id]/advance-reveal', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('host avança um passo da revelação', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id) // teamAssign -> teamAnswering

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const question = state!.currentQuestion!
    for (const teamId of teamIds) {
      const members = state!.teams![teamId]
      const memberIds = members.map((m) => m.playerId)
      for (const m of members) {
        await submitTeamAnswer(game.id, m.playerId, answerFor(question, memberIds))
      }
    }

    setSessionPlayer(players[0].id)
    const { revealKey } = (await getPublicGameState(game.id))!
    const res = await call(game.id, { fromKey: revealKey })
    expect(res.status).toBe(200)
    expect(await res.json()).toHaveProperty('phaseChanged')
    expect((await getPublicGameState(game.id))!.revealStep).toBe(1)

    // Segundo toque com a tela velha: não abre a próxima.
    expect((await call(game.id, { fromKey: revealKey })).status).toBe(200)
    expect((await getPublicGameState(game.id))!.revealStep).toBe(1)
  })

  it('não-host não pode revelar: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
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
