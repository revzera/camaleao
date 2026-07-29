import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { rateLimit } from './rate-limit'

function req(ip = '1.2.3.4') {
  return new NextRequest('http://localhost/api/whatever', {
    headers: { 'x-forwarded-for': ip },
  })
}

describe('rateLimit', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('libera até o limite, depois barra com 429', () => {
    const routeName = `test-route-${Math.random()}`
    for (let i = 0; i < 3; i++) {
      const res = rateLimit(req(), routeName, { limit: 3, windowMs: 60_000 })
      expect(res).toBeNull()
    }
    const blocked = rateLimit(req(), routeName, { limit: 3, windowMs: 60_000 })
    expect(blocked).not.toBeNull()
    expect(blocked?.status).toBe(429)
  })

  it('IPs diferentes têm buckets independentes', () => {
    const routeName = `test-route-${Math.random()}`
    rateLimit(req('1.1.1.1'), routeName, { limit: 1, windowMs: 60_000 })
    const blocked = rateLimit(req('1.1.1.1'), routeName, { limit: 1, windowMs: 60_000 })
    expect(blocked?.status).toBe(429)

    const otherIp = rateLimit(req('2.2.2.2'), routeName, { limit: 1, windowMs: 60_000 })
    expect(otherIp).toBeNull()
  })

  it('reseta depois que a janela expira', () => {
    const routeName = `test-route-${Math.random()}`
    rateLimit(req(), routeName, { limit: 1, windowMs: 60_000 })
    expect(rateLimit(req(), routeName, { limit: 1, windowMs: 60_000 })?.status).toBe(429)

    vi.advanceTimersByTime(60_001)
    expect(rateLimit(req(), routeName, { limit: 1, windowMs: 60_000 })).toBeNull()
  })

  it('identity explícita substitui o IP como chave do bucket', () => {
    const routeName = `test-route-${Math.random()}`
    rateLimit(req('9.9.9.9'), routeName, { limit: 1, windowMs: 60_000, identity: 'player-a' })
    // Mesmo IP, identity diferente: bucket separado.
    const other = rateLimit(req('9.9.9.9'), routeName, { limit: 1, windowMs: 60_000, identity: 'player-b' })
    expect(other).toBeNull()
    // Mesma identity de novo: bloqueado, mesmo trocando o IP.
    const same = rateLimit(req('8.8.8.8'), routeName, { limit: 1, windowMs: 60_000, identity: 'player-a' })
    expect(same?.status).toBe(429)
  })
})
