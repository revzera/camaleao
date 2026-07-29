import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET } from './route'

function call(code: string) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/status`, undefined, 'GET')
  return GET(req, { params: Promise.resolve({ code }) })
}

describe('GET /api/rooms/[code]/status', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('retorna só o status, sem players/config/stats (payload enxuto)', async () => {
    const { room } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id

    const res = await call(room.code)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toEqual({ status: 'LOBBY' })
    // não vaza nada além do status — é o ponto do endpoint
    expect(data.players).toBeUndefined()
    expect(data.stats).toBeUndefined()
    expect(data.config).toBeUndefined()
  })

  it('reflete IN_GAME quando a sala está jogando', async () => {
    const { room } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.room.update({ where: { id: room.id }, data: { status: 'IN_GAME' } })

    const res = await call(room.code)
    const data = await res.json()
    expect(data.status).toBe('IN_GAME')
  })

  it('aceita código minúsculo (normaliza pra maiúsculo)', async () => {
    const { room } = await createTestRoom(['Ana'])
    roomId = room.id

    const res = await call(room.code.toLowerCase())
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.status).toBe('LOBBY')
  })

  it('sala inexistente: 404', async () => {
    const res = await call('ZZZZZZ')
    expect(res.status).toBe(404)
  })
})
