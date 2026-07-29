import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

// Presença real no Ably não é algo que este teste possa produzir de verdade
// (nenhum cliente Ably real entra em presença aqui) — mockamos
// isPresentInAbly pra controlar o cenário explicitamente por teste, em vez
// de deixar a rota sempre "ver" ausência (o que tornaria o DB fallback
// impossível de testar) ou depender de rede real.
const { isPresentInAblyMock } = vi.hoisted(() => ({ isPresentInAblyMock: vi.fn() }))
vi.mock('@/lib/realtime/server', () => ({
  getRoomChannel: () => ({ publish: vi.fn() }),
  isPresentInAbly: isPresentInAblyMock,
}))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(code: string) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/transfer-host`, undefined)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/transfer-host', () => {
  let roomId: string | null = null
  beforeEach(() => {
    isPresentInAblyMock.mockReset()
  })
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('assume o host quando o Ably confirma que o host atual está ausente', async () => {
    isPresentInAblyMock.mockResolvedValue(false)
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.player.update({ where: { id: players[0].id }, data: { connected: false } })
    setSessionPlayer(players[1].id)

    const res = await call(room.code)
    expect(res.status).toBe(200)

    const updatedRoom = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updatedRoom?.hostPlayerId).toBe(players[1].id)
    const oldHost = await prisma.player.findUnique({ where: { id: players[0].id } })
    expect(oldHost?.isHost).toBe(false)
    const newHost = await prisma.player.findUnique({ where: { id: players[1].id } })
    expect(newHost?.isHost).toBe(true)
  })

  it('bloqueia se o Ably confirma que o host atual ainda está presente, mesmo que o Postgres diga o contrário', async () => {
    isPresentInAblyMock.mockResolvedValue(true)
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    // DB mentindo (ex: outro jogador reportou via /presence) — o Ably é
    // quem manda, então a transferência deve ser bloqueada mesmo assim.
    await prisma.player.update({ where: { id: players[0].id }, data: { connected: false } })
    setSessionPlayer(players[1].id)

    const res = await call(room.code)
    expect(res.status).toBe(409)

    const updatedRoom = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updatedRoom?.hostPlayerId).toBe(players[0].id) // não mudou
  })

  it('Ably indisponível: cai pro campo connected do Postgres como fallback', async () => {
    isPresentInAblyMock.mockResolvedValue(null)
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    // connected: true (default do createTestRoom) — deve bloquear via fallback.
    setSessionPlayer(players[1].id)

    const res = await call(room.code)
    expect(res.status).toBe(409)

    const updatedRoom = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updatedRoom?.hostPlayerId).toBe(players[0].id) // não mudou
  })

  it('quem não está na sala não pode assumir: 403', async () => {
    isPresentInAblyMock.mockResolvedValue(false)
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    await prisma.player.update({ where: { id: players[0].id }, data: { connected: false } })
    setSessionPlayer('intruso-id-qualquer')

    const res = await call(room.code)
    expect(res.status).toBe(403)
  })
})
