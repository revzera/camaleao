import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame, submitGuess } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/submit-bet`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

async function currentAnswer(gameId: string): Promise<number> {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  const snap = game!.configSnap as Record<string, unknown>
  return snap.qsmCurrentAnswer as number
}

/** Sobe até a fase 'betting': partida de 1 rodada, todos os palpites enviados. */
async function reachBettingPhase(roomCode: string, hostId: string, otherId: string) {
  const game = await startGame(roomCode, hostId, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })
  const answer = await currentAnswer(game.id)
  await submitGuess(game.id, hostId, answer - 1)
  await submitGuess(game.id, otherId, answer - 2)
  return game
}

describe('POST /api/games/[id]/submit-bet', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('aposta válida: sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await reachBettingPhase(room.code, players[0].id, players[1].id)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { targetPlayerId: players[0].id, amount: 0 })
    expect(res.status).toBe(200)
  })

  it('amount negativo: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await reachBettingPhase(room.code, players[0].id, players[1].id)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { targetPlayerId: players[0].id, amount: -1 })
    expect(res.status).toBe(400)
  })

  it('amount maior que o saldo: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await reachBettingPhase(room.code, players[0].id, players[1].id)
    setSessionPlayer(players[0].id)

    // Ninguém tem moedas ainda nesta rodada (é a primeira) — qualquer valor > 0 estoura o saldo.
    const res = await call(game.id, { targetPlayerId: players[0].id, amount: 999 })
    expect(res.status).toBe(400)
  })

  it('fora de fase (ainda em answering): 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { targetPlayerId: players[0].id, amount: 0 })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await reachBettingPhase(room.code, players[0].id, players[1].id)
    setSessionPlayer(null)

    const res = await call(game.id, { targetPlayerId: players[0].id, amount: 0 })
    expect(res.status).toBe(401)
  })
})
