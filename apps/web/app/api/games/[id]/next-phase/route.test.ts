import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/next-phase`, undefined)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/next-phase', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('who-am-i: discussion -> reveal (host encerra a brincadeira)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    // Método hostCustom começa em characterAssign; força discussion pra
    // testar só a transição desta rota (a rota de escrita já é testada em
    // lib/game/modes/who-am-i-write.test.ts).
    await prisma.game.update({ where: { id: game.id }, data: { phase: 'discussion' } })
    setSessionPlayer(players[0].id)

    const res = await call(game.id)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.phase).toBe('reveal')
  })

  it('não-host não pode avançar fase: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    await prisma.game.update({ where: { id: game.id }, data: { phase: 'discussion' } })
    setSessionPlayer(players[1].id)

    const res = await call(game.id)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toMatch(/host/i)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(null)

    const res = await call(game.id)
    expect(res.status).toBe(401)
  })

  it('jogo inexistente: erro tratado (400, não 500)', async () => {
    setSessionPlayer('qualquer-id')
    const res = await call('nao-existe')
    expect(res.status).toBe(400)
  })
})
