import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET } from './route'

function call(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}`, undefined, 'GET')
  return GET(req, { params: Promise.resolve({ id: gameId }) })
}

describe('GET /api/games/[id]', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('retorna o estado público do jogo pra quem participa', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(players[0].id)

    const res = await call(game.id)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.id).toBe(game.id)
    expect(data.players).toHaveLength(3)
  })

  // Segurança: um jogador de OUTRA sala não pode ler o estado deste jogo.
  it('quem não está na sala do jogo: 403', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })

    const outsider = await createTestRoom(['Intruso'])
    try {
      setSessionPlayer(outsider.players[0].id)
      const res = await call(game.id)
      expect(res.status).toBe(403)
    } finally {
      await cleanupTestRoom(outsider.room.id)
    }
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(null)

    const res = await call(game.id)
    expect(res.status).toBe(401)
  })

  it('jogo inexistente: 404', async () => {
    setSessionPlayer('qualquer-id')
    const res = await call('nao-existe')
    expect(res.status).toBe(404)
  })

  // serverNow existe pro cliente conseguir corrigir votingExpiresAt/turnExpiresAt
  // contra o relógio do próprio aparelho (ver ajuste em game-screen.tsx) — sem
  // isso, um celular com relógio atrasado mostra tempo sobrando na barra/anel de
  // contagem mesmo depois do prazo real (decidido sempre pelo servidor) já ter
  // vencido. Bug visto em produção no timer do top10-duvido.
  it('inclui serverNow no estado público, pra correção de relógio no cliente', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })
    setSessionPlayer(players[0].id)

    const before = Date.now()
    const res = await call(game.id)
    const after = Date.now()
    expect(res.status).toBe(200)

    const body = await res.json()
    expect(typeof body.serverNow).toBe('number')
    expect(body.serverNow).toBeGreaterThanOrEqual(before)
    expect(body.serverNow).toBeLessThanOrEqual(after)
  })
})
