import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame, submitCharacterVote, getWhoAmIState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET } from './route'

function call(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/others`, undefined, 'GET')
  return GET(req, { params: Promise.resolve({ id: gameId }) })
}

async function playThroughVoting(gameId: string, players: { id: string }[]) {
  let iterations = 0
  while (iterations < 20) {
    iterations++
    const g = await prisma.game.findUnique({ where: { id: gameId } })
    if (g?.phase !== 'characterAssign') return
    const snap = g.configSnap as Record<string, unknown>
    const targetId = (snap.assignQueue as string[])[0]
    const voters = players.filter((p) => p.id !== targetId)
    for (const voter of voters) {
      const state = (await getWhoAmIState(gameId, voter.id)) as { alreadyVoted?: boolean }
      if (state.alreadyVoted) continue
      await submitCharacterVote(gameId, voter.id, 0)
    }
  }
}

describe('GET /api/games/[id]/others (Quem Sou Eu)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('mostra os personagens dos outros, nunca o próprio', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    await playThroughVoting(game.id, players)
    setSessionPlayer(players[0].id)

    const res = await call(game.id)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.others).toHaveLength(3) // os outros 3, não a Ana
    expect(data.others.every((o: { playerId: string }) => o.playerId !== players[0].id)).toBe(true)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(null)

    const res = await call(game.id)
    expect(res.status).toBe(401)
  })
})
