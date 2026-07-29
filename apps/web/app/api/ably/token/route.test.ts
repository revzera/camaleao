import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { setSessionPlayer } from '@/lib/game/testing/route-helpers'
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

  it('com sessão, gera um token request pro clientId do jogador', async () => {
    setSessionPlayer('player-teste-123')
    const res = await GET()
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.clientId).toBe('player-teste-123')
    expect(data.keyName).toBeTruthy()
  })

  it('sem ABLY_API_KEY configurada: 503', async () => {
    setSessionPlayer('player-teste-123')
    delete process.env.ABLY_API_KEY
    const res = await GET()
    expect(res.status).toBe(503)
  })
})
