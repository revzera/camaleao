import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '@/lib/game/testing/db-helpers'
import { startGame, advancePhase, submitVote } from '@/lib/game/engine'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/guess`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

async function setupCaughtImpostor(roomCode: string, hostId: string) {
  const game = await startGame(roomCode, hostId, {
    modeId: 'word-hint',
    contentSource: 'library',
    rounds: 1,
    winRule: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
  })
  await playThroughClueGiving(game.id)
  await advancePhase(game.id, hostId)
  const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
  const impostor = assignments.find((a) => a.role === 'impostor')!
  const civilians = assignments.filter((a) => a.role === 'civilian')
  for (const civ of civilians) await submitVote(game.id, civ.playerId, impostor.playerId)
  await advancePhase(game.id, hostId) // -> impostorGuess
  return { game, impostor }
}

describe('POST /api/games/[id]/guess', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('impostor envia o palpite com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const { game, impostor } = await setupCaughtImpostor(room.code, players[0].id)
    setSessionPlayer(impostor.playerId)

    const res = await call(game.id, { guess: 'um chute qualquer' })
    expect(res.status).toBe(200)
  })

  it('quem não é o impostor não pode palpitar: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const { game, impostor } = await setupCaughtImpostor(room.code, players[0].id)
    const civilian = (await prisma.assignment.findMany({ where: { gameId: game.id } })).find(
      (a) => a.playerId !== impostor.playerId,
    )!
    setSessionPlayer(civilian.playerId)

    const res = await call(game.id, { guess: 'um chute qualquer' })
    expect(res.status).toBe(400)
  })

  it('palpite vazio: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const { game, impostor } = await setupCaughtImpostor(room.code, players[0].id)
    setSessionPlayer(impostor.playerId)

    const res = await call(game.id, { guess: '' })
    expect(res.status).toBe(400)
  })
})
