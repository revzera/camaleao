import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { SESSION_COOKIE_NAME } from '@/lib/session'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(code: string) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/leave`, undefined)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/leave', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('jogador comum sai e é removido da sala', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const res = await call(room.code)
    expect(res.status).toBe(200)

    const remaining = await prisma.player.findMany({ where: { roomId: room.id } })
    expect(remaining).toHaveLength(1)
    expect(remaining[0].id).toBe(players[0].id)
  })

  it('limpa a cookie de sessão real (camelao-pid), não um nome desatualizado', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const store = setSessionPlayer(players[1].id)

    const res = await call(room.code)
    expect(res.status).toBe(200)
    expect(store.delete).toHaveBeenCalledWith(SESSION_COOKIE_NAME)
  })

  it('se o host sai, o host passa pro próximo jogador', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[0].id) // Ana é a host

    await call(room.code)

    const updatedRoom = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updatedRoom?.hostPlayerId).toBe(players[1].id)
    const newHost = await prisma.player.findUnique({ where: { id: players[1].id } })
    expect(newHost?.isHost).toBe(true)
  })

  it('chamar duas vezes seguidas não quebra (idempotente)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const res1 = await call(room.code)
    expect(res1.status).toBe(200)

    // Segunda chamada: getPlayerId ainda "autentica" como o mesmo id (mock),
    // mas o jogador já não existe mais na sala -> 404, não 500.
    const res2 = await call(room.code)
    expect(res2.status).toBe(404)
  })

  it('sem sessão: 401', async () => {
    const { room } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code)
    expect(res.status).toBe(401)
  })

  it('sala inexistente: 404', async () => {
    setSessionPlayer('qualquer-id')
    const res = await call('ZZZZZZ')
    expect(res.status).toBe(404)
  })
})
