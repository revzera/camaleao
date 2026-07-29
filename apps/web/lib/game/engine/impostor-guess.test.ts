import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, advancePhase, submitVote, submitImpostorGuess } from './index'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '../testing/db-helpers'


async function setupCaughtImpostor(roomCode: string, hostId: string) {
  const game = await startGame(roomCode, hostId, {
    modeId: 'word-hint',
    contentSource: 'library',
    rounds: 1,
    winRule: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
  })
  await playThroughClueGiving(game.id)
  await advancePhase(game.id, hostId) // discussion -> voting

  const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
  const impostor = assignments.find((a) => a.role === 'impostor')!
  const civilian = assignments.find((a) => a.role === 'civilian')!
  const civilians = assignments.filter((a) => a.role === 'civilian')
  for (const civ of civilians) {
    await submitVote(game.id, civ.playerId, impostor.playerId)
  }
  const nextPhase = await advancePhase(game.id, hostId) // voting -> impostorGuess (pego)
  return { gameId: game.id, impostor, civilianWord: (civilian.secret as { word: string }).word, nextPhase }
}

describe('regra B (IMPOSTOR_VOTED_BUT_GUESSES_WINS) — última chance', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('impostor pego vai pra fase de palpite, não direto pro reveal', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const { nextPhase } = await setupCaughtImpostor(room.code, players[0].id)
    expect(nextPhase).toBe('impostorGuess')
  })

  it('impostor acerta o palpite: impostor vence mesmo pego', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const { gameId, impostor, civilianWord } = await setupCaughtImpostor(room.code, players[0].id)

    const res = await submitImpostorGuess(gameId, impostor.playerId, civilianWord)
    expect(res.phaseChanged).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: gameId } })
    const result = final?.result as { winner: string } | null
    expect(result?.winner).toBe('impostor')
  })

  it('impostor erra o palpite: civis vencem', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const { gameId, impostor } = await setupCaughtImpostor(room.code, players[0].id)

    await submitImpostorGuess(gameId, impostor.playerId, 'um chute completamente errado')

    const final = await prisma.game.findUnique({ where: { id: gameId } })
    const result = final?.result as { winner: string } | null
    expect(result?.winner).toBe('civilian')
  })

  it('só o impostor pode palpitar', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const { gameId } = await setupCaughtImpostor(room.code, players[0].id)

    const assignments = await prisma.assignment.findMany({ where: { gameId } })
    const civilian = assignments.find((a) => a.role === 'civilian')!

    await expect(submitImpostorGuess(gameId, civilian.playerId, 'qualquer coisa')).rejects.toThrow(
      /Apenas o impostor/,
    )
  })
})
