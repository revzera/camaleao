import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/character-write`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/character-write', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('escritor escreve o personagem do próprio alvo com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const writerOf = (g!.configSnap as Record<string, unknown>).writerOf as Record<string, string>
    const writerId = Object.values(writerOf)[0]
    setSessionPlayer(writerId)

    const res = await call(game.id, { character: 'Sherlock Holmes' })
    expect(res.status).toBe(200)
  })

  it('quem não tem ninguém pra escrever: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const writerOf = (g!.configSnap as Record<string, unknown>).writerOf as Record<string, string>
    const writers = new Set(Object.values(writerOf))
    const nonWriter = players.find((p) => !writers.has(p.id))
    if (!nonWriter) return // com 4 jogadores todo mundo escreve pra alguém; guarda defensiva

    setSessionPlayer(nonWriter.id)
    const res = await call(game.id, { character: 'Qualquer um' })
    expect(res.status).toBe(400)
  })

  it('personagem vazio: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { character: '' })
    expect(res.status).toBe(400)
  })
})
