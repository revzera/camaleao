import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, resetToLobby } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

async function usedQuestionIds(gameId: string): Promise<string[]> {
  const game = await prisma.game.findUniqueOrThrow({ where: { id: gameId } })
  const snap = game.configSnap as Record<string, unknown>
  const roundQuestions = snap.roundQuestions as { id: string }[]
  return roundQuestions.map((q) => q.id)
}

describe('who-knows-you — anti-repetição de pergunta', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('não repete perguntas numa segunda partida na mesma sala', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game1 = await startGame(room.code, players[0].id, {
      modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 3,
    })
    const usedIn1 = await usedQuestionIds(game1.id)

    await resetToLobby(game1.id, players[0].id)

    const game2 = await startGame(room.code, players[0].id, {
      modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 3,
    })
    const usedIn2 = await usedQuestionIds(game2.id)

    expect(usedIn2.some((id) => usedIn1.includes(id))).toBe(false)

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = room2!.config as Record<string, unknown>
    expect(roomConfig.wkyUsedQuestionIds).toEqual(
      expect.arrayContaining([...usedIn1, ...usedIn2]),
    )
  })

  it('dá a volta (reseta o histórico) quando a sala já esgotou o pool leve', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const { whoKnowsYouLibrary } = await import('../content/library/who-knows-you')
    const leveIds = whoKnowsYouLibrary.filter((q) => q.intensity === 'leve').map((q) => q.id)
    await prisma.room.update({ where: { id: room.id }, data: { config: { wkyUsedQuestionIds: leveIds } } })

    const game = await startGame(room.code, players[0].id, {
      modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 3,
    })
    expect(game.phase).toBe('teamAssign') // não travou o início da partida
  })
})
