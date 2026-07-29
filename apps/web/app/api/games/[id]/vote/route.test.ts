import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame, advancePhase } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/vote`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

async function setupVotingPhase(roomCode: string, hostId: string) {
  const game = await startGame(roomCode, hostId, {
    modeId: 'word-hint',
    contentSource: 'library',
    rounds: 1,
    winRule: 'IMPOSTOR_VOTED_LOSES',
  })
  await playThroughClueGiving(game.id)
  await advancePhase(game.id, hostId) // discussion -> voting
  return game
}

describe('POST /api/games/[id]/vote', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('registra o voto de um jogador válido', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await setupVotingPhase(room.code, players[0].id)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { targetId: players[1].id })
    expect(res.status).toBe(200)

    const vote = await prisma.vote.findFirst({ where: { gameId: game.id, voterId: players[0].id } })
    expect(vote?.targetId).toBe(players[1].id)
  })

  it('corpo inválido (sem targetId): 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await setupVotingPhase(room.code, players[0].id)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, {})
    expect(res.status).toBe(400)
  })

  it('votar em si mesmo: 400 (erro do engine repassado)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await setupVotingPhase(room.code, players[0].id)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { targetId: players[0].id })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toMatch(/não pode votar em si mesmo/)
  })

  it('rate limit: barra depois de 20 votos do mesmo jogador em 1 minuto (429)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await setupVotingPhase(room.code, players[0].id)
    setSessionPlayer(players[0].id)

    for (let i = 0; i < 20; i++) {
      const res = await call(game.id, { targetId: players[1].id })
      expect(res.status).toBe(200)
    }

    const blocked = await call(game.id, { targetId: players[1].id })
    expect(blocked.status).toBe(429)
  }, 60_000) // 21 round-trips reais ao Neon (não é hang, é soma de latência) — o default de 30s estoura por pouco

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await setupVotingPhase(room.code, players[0].id)
    setSessionPlayer(null)

    const res = await call(game.id, { targetId: players[1].id })
    expect(res.status).toBe(401)
  })
})
