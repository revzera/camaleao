import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(code: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/presence`, body)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/presence', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('marca o próprio jogador como desconectado', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { playerId: players[0].id, connected: false })
    expect(res.status).toBe(200)

    const updated = await prisma.player.findUnique({ where: { id: players[0].id } })
    expect(updated?.connected).toBe(false)
  })

  it('marca de volta como conectado', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    await prisma.player.update({ where: { id: players[0].id }, data: { connected: false } })
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { playerId: players[0].id, connected: true })
    expect(res.status).toBe(200)
    const updated = await prisma.player.findUnique({ where: { id: players[0].id } })
    expect(updated?.connected).toBe(true)
  })

  it('um jogador pode relatar a presença de OUTRO membro da mesma sala (relay via Ably Presence)', async () => {
    // Este é o uso legítimo e esperado: lib/realtime/client.ts reporta pro
    // servidor a presença de outros jogadores que observa via Ably, não só
    // a própria. Ações sensíveis (transfer-host) não confiam neste campo
    // sozinho — ver isPresentInAbly em lib/realtime/server.ts.
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[1].id) // Bia relata sobre a Ana

    const res = await call(room.code, { playerId: players[0].id, connected: false })
    expect(res.status).toBe(200)

    const updated = await prisma.player.findUnique({ where: { id: players[0].id } })
    expect(updated?.connected).toBe(false)
  })

  it('jogador alvo não existe nesta sala: 404', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { playerId: 'nao-existe', connected: true })
    expect(res.status).toBe(404)
  })

  it('sessão de jogador de OUTRA sala não pode reportar presença aqui: 403', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    const other = await createTestRoom(['Bia'])
    try {
      setSessionPlayer(other.players[0].id)
      const res = await call(room.code, { playerId: players[0].id, connected: false })
      expect(res.status).toBe(403)

      const untouched = await prisma.player.findUnique({ where: { id: players[0].id } })
      expect(untouched?.connected).toBe(true)
    } finally {
      await cleanupTestRoom(other.room.id)
    }
  })

  it('corpo inválido: 400', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(players[0].id)
    const res = await call(room.code, { playerId: 123, connected: 'sim' })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code, { playerId: players[0].id, connected: false })
    expect(res.status).toBe(401)

    const untouched = await prisma.player.findUnique({ where: { id: players[0].id } })
    expect(untouched?.connected).toBe(true)
  })
})
