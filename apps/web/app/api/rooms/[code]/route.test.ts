import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET } from './route'

function call(code: string) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}`, undefined, 'GET')
  return GET(req, { params: Promise.resolve({ code }) })
}

describe('GET /api/rooms/[code]', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('retorna o estado público da sala mesmo sem sessão (anônimo pode ver antes de entrar)', async () => {
    const { room } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.players).toHaveLength(2)
  })

  it('esconde customFieldValues de quem não é host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.room.update({
      where: { id: room.id },
      data: { config: { modeId: 'word-hint', customFieldValues: { customWord: 'segredo' } } },
    })

    setSessionPlayer(players[1].id)
    const res = await call(room.code)
    const data = await res.json()
    expect(data.config.customFieldValues).toBeUndefined()
  })

  it('sala inexistente: 404', async () => {
    setSessionPlayer(null)
    const res = await call('ZZZZZZ')
    expect(res.status).toBe(404)
  })
})
