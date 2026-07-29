import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(code: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/session-mode`, body)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/session-mode', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('host muda o modo de sessão', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'], { sessionMode: 'local' })
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { sessionMode: 'online' })
    expect(res.status).toBe(200)
    const updated = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updated?.sessionMode).toBe('online')
  })

  it('não-host: 403', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const res = await call(room.code, { sessionMode: 'online' })
    expect(res.status).toBe(403)
  })

  it('valor fora do enum: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { sessionMode: 'presencial' })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code, { sessionMode: 'online' })
    expect(res.status).toBe(401)
  })
})
