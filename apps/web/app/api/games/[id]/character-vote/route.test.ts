import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/character-vote`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/character-vote', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('vota no primeiro card (índice 0) com sucesso — regressão do bug "0 é falsy"', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const targetId = ((g!.configSnap as Record<string, unknown>).assignQueue as string[])[0]
    const voter = players.find((p) => p.id !== targetId)!
    setSessionPlayer(voter.id)

    const res = await call(game.id, { candidateIndex: 0 })
    expect(res.status).toBe(200)
  })

  it('candidateIndex fora do range aceito: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { candidateIndex: 99 })
    expect(res.status).toBe(400)
  })

  it('alvo não pode votar no próprio personagem: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const targetId = ((g!.configSnap as Record<string, unknown>).assignQueue as string[])[0]
    setSessionPlayer(targetId)

    const res = await call(game.id, { candidateIndex: 0 })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(null)

    const res = await call(game.id, { candidateIndex: 0 })
    expect(res.status).toBe(401)
  })
})
