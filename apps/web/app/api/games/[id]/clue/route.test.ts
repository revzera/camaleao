import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/clue`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/clue', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('quem está na vez dá a dica com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const turnOrder = (g!.configSnap as Record<string, unknown>).turnOrder as string[]
    setSessionPlayer(turnOrder[0])

    const res = await call(game.id, { text: 'uma dica' })
    expect(res.status).toBe(200)
  })

  it('fora de vez: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const turnOrder = (g!.configSnap as Record<string, unknown>).turnOrder as string[]
    setSessionPlayer(turnOrder[1])

    const res = await call(game.id, { text: 'fora de vez' })
    expect(res.status).toBe(400)
  })

  it('texto vazio: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { text: '' })
    expect(res.status).toBe(400)
  })
})
