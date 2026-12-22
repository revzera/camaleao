import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'
import { POST } from './route'

function call(code: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/join`, body)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/join', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('novo jogador entra na sala com nick e cor', async () => {
    const { room } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code, { nick: 'Bia', color: PLAYER_COLORS[1] })
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.roomCode).toBe(room.code)

    const players = await prisma.player.findMany({ where: { roomId: room.id } })
    expect(players).toHaveLength(2)
  })

  it('sala inexistente: 404', async () => {
    setSessionPlayer(null)
    const res = await call('ZZZZZZ', { nick: 'Bia' })
    expect(res.status).toBe(404)
  })

  it('sala já em jogo: 409', async () => {
    const { room } = await createTestRoom(['Ana'])
    roomId = room.id
    await prisma.room.update({ where: { id: room.id }, data: { status: 'IN_GAME' } })
    setSessionPlayer(null)

    const res = await call(room.code, { nick: 'Bia' })
    expect(res.status).toBe(409)
  })

  it('cor já usada por outro jogador: 409', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code, { nick: 'Bia', color: players[0].color })
    expect(res.status).toBe(409)
  })

  it('com as 8 cores em uso, a 9ª pessoa ainda entra', async () => {
    const { room, players } = await createTestRoom(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'])
    roomId = room.id
    for (const [i, p] of players.entries()) {
      await prisma.player.update({ where: { id: p.id }, data: { color: PLAYER_COLORS[i] } })
    }
    setSessionPlayer(null)

    const res = await call(room.code, { nick: 'Nona', color: PLAYER_COLORS[0] })
    expect(res.status).toBe(201)
  })

  it('quem já tem sessão ativa nesta sala reconecta em vez de criar player novo', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    await prisma.player.update({ where: { id: players[0].id }, data: { connected: false } })
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { nick: 'Ignorado', color: PLAYER_COLORS[2] })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.playerId).toBe(players[0].id)

    const allPlayers = await prisma.player.findMany({ where: { roomId: room.id } })
    expect(allPlayers).toHaveLength(1) // não duplicou
    const reconnected = await prisma.player.findUnique({ where: { id: players[0].id } })
    expect(reconnected?.connected).toBe(true)
  })

  it('rate limit: barra depois de 30 tentativas por IP em 1 minuto (429)', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(null)

    // IP dedicado pra este teste: os outros testes deste arquivo também
    // chamam a rota e compartilhariam o bucket "unknown" (sem
    // x-forwarded-for), o que contaminaria a contagem aqui.
    const { NextRequest } = await import('next/server')
    const ip = `203.0.113.${Math.floor(Math.random() * 255)}`
    const makeReq = () =>
      new NextRequest(`http://localhost/api/rooms/${room.code}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
        // Corpo inválido de propósito (cor já usada) — barato, ainda conta
        // pro rate limit porque a checagem roda antes da validação do corpo.
        body: JSON.stringify({ nick: 'Bia', color: players[0].color }),
      })

    for (let i = 0; i < 30; i++) {
      const res = await POST(makeReq(), { params: Promise.resolve({ code: room.code }) })
      expect(res.status).toBe(409)
    }

    const blocked = await POST(makeReq(), { params: Promise.resolve({ code: room.code }) })
    expect(blocked.status).toBe(429)
  })

  it('rejeita nick vazio', async () => {
    const { room } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(null)
    const res = await call(room.code, { nick: '' })
    expect(res.status).toBe(400)
  })
})
