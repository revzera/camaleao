import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, advancePhase, submitVote } from '../engine'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '../testing/db-helpers'


describe('word-hint (Camaleão) — fluxo completo', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('civis vencem quando o impostor é o mais votado (regra A, padrão)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    expect(game.phase).toBe('clueGiving')

    await playThroughClueGiving(game.id)
    const afterClues = await prisma.game.findUnique({ where: { id: game.id } })
    expect(afterClues?.phase).toBe('discussion')

    const nextPhase = await advancePhase(game.id, players[0].id)
    expect(nextPhase).toBe('voting')

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const impostor = assignments.find((a) => a.role === 'impostor')!
    const civilians = assignments.filter((a) => a.role === 'civilian')

    // Todo mundo vota no impostor.
    for (const civ of civilians) {
      await submitVote(game.id, civ.playerId, impostor.playerId)
    }

    const revealPhase = await advancePhase(game.id, players[0].id)
    expect(revealPhase).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { winner: string; eliminatedId: string | null } | null
    expect(result?.winner).toBe('civilian')
    expect(result?.eliminatedId).toBe(impostor.playerId)
  })

  it('impostor vence quando passa batido', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })

    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id) // discussion -> voting

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const impostor = assignments.find((a) => a.role === 'impostor')!
    const civilians = assignments.filter((a) => a.role === 'civilian')

    // Ninguém vota no impostor — todos votam no primeiro civil.
    const scapegoat = civilians[0]
    for (const civ of civilians) {
      if (civ.playerId === scapegoat.playerId) continue
      await submitVote(game.id, civ.playerId, scapegoat.playerId)
    }
    await submitVote(game.id, impostor.playerId, scapegoat.playerId)

    await advancePhase(game.id, players[0].id) // voting -> reveal

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { winner: string } | null
    expect(result?.winner).toBe('impostor')
  })
})

describe('submitVote — segurança', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('rejeita voto de jogador sem assignment nesta partida', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id)

    // Cria uma sala/jogador completamente separado e tenta votar no jogo desta sala.
    const { room: otherRoom, players: otherPlayers } = await createTestRoom(['Intruso'])
    try {
      const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
      await expect(
        submitVote(game.id, otherPlayers[0].id, assignments[0].playerId),
      ).rejects.toThrow(/não pode votar/)
    } finally {
      await cleanupTestRoom(otherRoom.id)
    }
  })

  it('rejeita votar em si mesmo', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id)

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    await expect(submitVote(game.id, assignments[0].playerId, assignments[0].playerId)).rejects.toThrow(
      /não pode votar em si mesmo/,
    )
  })

  it('só aceita voto na fase de votação', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    await expect(
      submitVote(game.id, assignments[0].playerId, assignments[1].playerId),
    ).rejects.toThrow(/Não é fase de votação/)
  })
})
