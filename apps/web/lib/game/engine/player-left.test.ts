import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, submitClue, handlePlayerLeftGame, advancePhase, submitVote } from './index'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

describe('handlePlayerLeftGame — clueGiving (word-hint/hidden-name)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('remove o jogador que saiu da ordem de turnos, sem travar quem ainda vai falar', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })

    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const turnOrder = (g!.configSnap as Record<string, unknown>).turnOrder as string[]
    // Alguém que ainda não falou (não é o próximo da vez) sai da sala.
    // Não pode ser o impostor: a saída dele anula a partida (teste próprio).
    const impostor = await prisma.assignment.findFirst({ where: { gameId: game.id, role: 'impostor' } })
    const departed = turnOrder.slice(1).reverse().find((id) => id !== impostor!.playerId)!

    await handlePlayerLeftGame(game.id, departed)

    const afterLeave = await prisma.game.findUnique({ where: { id: game.id } })
    const newTurnOrder = (afterLeave!.configSnap as Record<string, unknown>).turnOrder as string[]
    expect(newTurnOrder).not.toContain(departed)
    expect(afterLeave?.phase).toBe('clueGiving') // ainda tem gente pra falar

    // O resto do grupo consegue terminar a fase de dicas normalmente.
    let cluesGiven = 0
    while (cluesGiven < 10) {
      const state = await prisma.game.findUnique({ where: { id: game.id } })
      if (state?.phase !== 'clueGiving') break
      const snap = state.configSnap as Record<string, unknown>
      const order = snap.turnOrder as string[]
      const clueCount = await prisma.clue.count({ where: { gameId: game.id } })
      const currentPlayerId = order[clueCount]
      if (!currentPlayerId) break
      await submitClue(game.id, currentPlayerId, `dica ${clueCount}`)
      cluesGiven++
    }
    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('discussion')
  })

  it('se o departido era o último faltando dar dica, avança sozinho pra discussion', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })

    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = g!.configSnap as Record<string, unknown>
    // Põe um civil por último: a saída do impostor anula a partida.
    const impostor = await prisma.assignment.findFirst({ where: { gameId: game.id, role: 'impostor' } })
    const turnOrder = [...(snap.turnOrder as string[])].sort((a) => (a === impostor!.playerId ? -1 : 0))
    await prisma.game.update({ where: { id: game.id }, data: { configSnap: { ...snap, turnOrder } as object } })

    // Todos menos o último dão dica.
    for (let i = 0; i < turnOrder.length - 1; i++) {
      await submitClue(game.id, turnOrder[i], `dica ${i}`)
    }
    // O último (única pessoa que falta) sai da sala.
    await handlePlayerLeftGame(game.id, turnOrder[turnOrder.length - 1])

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('discussion')
  })
})

describe('handlePlayerLeftGame — impostorGuess', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('se o impostor sai bem na hora do próprio palpite, revela na hora (conta como palpite não dado)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
    })

    let cluesGiven = 0
    while (cluesGiven < 10) {
      const state = await prisma.game.findUnique({ where: { id: game.id } })
      if (state?.phase !== 'clueGiving') break
      const snap = state.configSnap as Record<string, unknown>
      const order = snap.turnOrder as string[]
      const clueCount = await prisma.clue.count({ where: { gameId: game.id } })
      const currentPlayerId = order[clueCount]
      if (!currentPlayerId) break
      await submitClue(game.id, currentPlayerId, `dica ${clueCount}`)
      cluesGiven++
    }
    await advancePhase(game.id, players[0].id) // discussion -> voting

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const impostor = assignments.find((a) => a.role === 'impostor')!
    const civilians = assignments.filter((a) => a.role === 'civilian')
    for (const civ of civilians) {
      await submitVote(game.id, civ.playerId, impostor.playerId)
    }
    const nextPhase = await advancePhase(game.id, players[0].id) // voting -> impostorGuess
    expect(nextPhase).toBe('impostorGuess')

    await handlePlayerLeftGame(game.id, impostor.playerId)

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('reveal')
    const result = final?.result as { winner: string } | null
    // Sem palpite dado, conta como erro — civis vencem.
    expect(result?.winner).toBe('civilian')
  })
})
