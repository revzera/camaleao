import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/submit-guess`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

async function currentAnswer(gameId: string): Promise<number> {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  const snap = game!.configSnap as Record<string, unknown>
  return snap.qsmCurrentAnswer as number
}

describe('POST /api/games/[id]/submit-guess', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('palpite válido: sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
    const answer = await currentAnswer(game.id)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { value: answer - 1 })
    expect(res.status).toBe(200)
  })

  it('valor não numérico: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { value: 'não é número' })
    expect(res.status).toBe(400)
  })

  it('fora de fase (rodada já em roundReveal): 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
    const answer = await currentAnswer(game.id)
    setSessionPlayer(players[0].id)
    await call(game.id, { value: answer - 1 })

    setSessionPlayer(players[1].id)
    await call(game.id, { value: answer - 2 }) // fecha a rodada -> roundReveal

    setSessionPlayer(players[0].id)
    const res = await call(game.id, { value: answer - 3 })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
    setSessionPlayer(null)

    const res = await call(game.id, { value: 10 })
    expect(res.status).toBe(401)
  })
})
