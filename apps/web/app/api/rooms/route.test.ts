import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

describe('POST /api/rooms — criar sala', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('cria a sala, o jogador vira host, e retorna roomCode + playerId', async () => {
    setSessionPlayer(null)
    const req = jsonRequest('http://localhost/api/rooms', { nick: 'Ana' })
    const res = await POST(req)
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.roomCode).toHaveLength(6)
    expect(data.playerId).toBeTruthy()

    const room = await prisma.room.findUnique({ where: { code: data.roomCode }, include: { players: true } })
    roomId = room!.id
    expect(room?.status).toBe('LOBBY')
    expect(room?.hostPlayerId).toBe(data.playerId)
    expect(room?.players).toHaveLength(1)
    expect(room?.players[0].isHost).toBe(true)
    expect(room?.players[0].nick).toBe('Ana')
  })

  it('rejeita nick vazio', async () => {
    setSessionPlayer(null)
    const req = jsonRequest('http://localhost/api/rooms', { nick: '' })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('rejeita nick ausente', async () => {
    setSessionPlayer(null)
    const req = jsonRequest('http://localhost/api/rooms', {})
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('rejeita cor fora da paleta permitida', async () => {
    setSessionPlayer(null)
    const req = jsonRequest('http://localhost/api/rooms', { nick: 'Ana', color: '#000000' })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('rate limit: barra depois de estourar o limite por IP (429)', async () => {
    const roomIds: string[] = []
    const ip = `198.51.100.${Math.floor(Math.random() * 255)}`
    const { NextRequest } = await import('next/server')
    const makeReq = () =>
      new NextRequest('http://localhost/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
        body: JSON.stringify({ nick: 'Ana' }),
      })

    try {
      setSessionPlayer(null)
      for (let i = 0; i < 10; i++) {
        const res = await POST(makeReq())
        expect(res.status).toBe(201)
        const data = await res.json()
        const room = await prisma.room.findUnique({ where: { code: data.roomCode } })
        roomIds.push(room!.id)
      }

      const blocked = await POST(makeReq())
      expect(blocked.status).toBe(429)
    } finally {
      for (const id of roomIds) await cleanupTestRoom(id)
    }
  })

  it('corpo que não é JSON válido retorna 400 em vez de derrubar a rota', async () => {
    setSessionPlayer(null)
    const req = new (await import('next/server')).NextRequest('http://localhost/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'isso não é json',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
