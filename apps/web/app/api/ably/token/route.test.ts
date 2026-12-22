import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { setSessionPlayer } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET } from './route'

describe('GET /api/ably/token', () => {
  const originalKey = process.env.ABLY_API_KEY
  afterEach(() => {
    process.env.ABLY_API_KEY = originalKey
  })

  it('sem sessão: 401', async () => {
    setSessionPlayer(null)
    const res = await GET()
    expect(res.status).toBe(401)
  })

  it('com sessão, o token vale só pra própria sala e não permite publicar', async () => {
    const { room, players } = await createTestRoom(['Ana'])
    try {
      setSessionPlayer(players[0].id)
      const res = await GET()
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.clientId).toBe(players[0].id)
      expect(data.keyName).toBeTruthy()
      expect(JSON.parse(data.capability)).toEqual({ [`room:${room.code}`]: ['presence', 'subscribe'] })
    } finally {
      await cleanupTestRoom(room.id)
    }
  })

  it('jogador que não existe mais: 403', async () => {
    setSessionPlayer('player-que-saiu')
    expect((await GET()).status).toBe(403)
  })

  it('sem ABLY_API_KEY configurada: 503', async () => {
    setSessionPlayer('player-teste-123')
    delete process.env.ABLY_API_KEY
    const res = await GET()
    expect(res.status).toBe(503)
  })
})
