import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(code: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/kick`, body)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/kick', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('host kicka um jogador com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { targetPlayerId: players[1].id })
    expect(res.status).toBe(200)

    const remaining = await prisma.player.findMany({ where: { roomId: room.id } })
    expect(remaining).toHaveLength(1)
  })

  it('não-host não pode kickar: 403', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const res = await call(room.code, { targetPlayerId: players[2].id })
    expect(res.status).toBe(403)
  })

  it('não é possível kickar o próprio host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { targetPlayerId: players[0].id })
    expect(res.status).toBe(400)
  })

  it('só funciona no lobby, não durante a partida', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.room.update({ where: { id: room.id }, data: { status: 'IN_GAME' } })
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { targetPlayerId: players[1].id })
    expect(res.status).toBe(409)
  })

  it('alvo inexistente: 404', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { targetPlayerId: 'nao-existe' })
    expect(res.status).toBe(404)
  })
})
