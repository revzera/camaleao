import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { getRoomPublicState } from '@/lib/game/rooms'
import { POST } from './route'

const call = (code: string, body: unknown) =>
  POST(jsonRequest(`http://localhost/api/rooms/${code}/face`, body), { params: Promise.resolve({ code }) })

describe('POST /api/rooms/[code]/face', () => {
  const roomIds: string[] = []
  afterEach(async () => {
    for (const id of roomIds.splice(0)) await cleanupTestRoom(id)
  })

  it('troca só o próprio rosto, e a sala toda passa a ver', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomIds.push(room.id)
    setSessionPlayer(players[1].id)

    expect((await call(room.code, { face: 'micah-03' })).status).toBe(200)
    const state = await getRoomPublicState(room.code)
    expect(state!.players.map((p) => p.face)).toEqual([null, 'micah-03'])
  })

  it('rosto que não existe na galeria: 400', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomIds.push(room.id)
    setSessionPlayer(players[0].id)
    expect((await call(room.code, { face: '../../x' })).status).toBe(400)
  })

  it('sem sessão: 401; de outra sala: 403, sem mudar nada', async () => {
    const a = await createTestRoom(['Ana'])
    const b = await createTestRoom(['Bia'])
    roomIds.push(a.room.id, b.room.id)
    setSessionPlayer(null)
    expect((await call(a.room.code, { face: 'micah-03' })).status).toBe(401)
    setSessionPlayer(b.players[0].id)
    expect((await call(a.room.code, { face: 'micah-03' })).status).toBe(403)
    expect((await prisma.player.findUniqueOrThrow({ where: { id: b.players[0].id } })).face).toBeNull()
  })
})
