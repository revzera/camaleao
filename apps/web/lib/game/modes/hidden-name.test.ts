import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, advancePhase, submitVote } from '../engine'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '../testing/db-helpers'


describe('hidden-name (Impostor Disfarçado)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('setup: exatamente 1 jogador destoa (impostor), o resto recebe o mesmo termo', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'hidden-name', contentSource: 'library' })
    expect(game.phase).toBe('clueGiving')

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    expect(assignments).toHaveLength(4)

    const impostors = assignments.filter((a) => a.role === 'impostor')
    const civilians = assignments.filter((a) => a.role === 'civilian')
    expect(impostors).toHaveLength(1)
    expect(civilians).toHaveLength(3)

    const commonNames = new Set(civilians.map((a) => (a.secret as { name: string }).name))
    expect(commonNames.size).toBe(1) // todos os civis têm o MESMO nome

    const impostorName = (impostors[0].secret as { name: string }).name
    expect(commonNames.has(impostorName)).toBe(false) // o impostor destoa
  })

  it('civis vencem quando o impostor é o mais votado', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'hidden-name',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id) // discussion -> voting

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const impostor = assignments.find((a) => a.role === 'impostor')!
    const civilians = assignments.filter((a) => a.role === 'civilian')
    for (const civ of civilians) {
      await submitVote(game.id, civ.playerId, impostor.playerId)
    }

    await advancePhase(game.id, players[0].id) // voting -> reveal
    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { winner: string; eliminatedId: string | null } | null
    expect(result?.winner).toBe('civilian')
    expect(result?.eliminatedId).toBe(impostor.playerId)
  })
})
