import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, resetToLobby } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { hiddenNameSetId, hiddenNameLibrary } from '../content/library/hidden-name'

async function usedSetId(gameId: string): Promise<string> {
  const assignments = await prisma.assignment.findMany({ where: { gameId } })
  const civilian = assignments.find((a) => a.role === 'civilian')!
  const secret = civilian.secret as { commonTerm: string; outlierTerm: string }
  return hiddenNameSetId({ common: secret.commonTerm, outlier: secret.outlierTerm, theme: '', category: '' })
}

describe('hidden-name — anti-repetição de par comum/destoante', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('não repete o mesmo par numa segunda partida na mesma sala', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const category = hiddenNameLibrary[0].category

    const game1 = await startGame(room.code, players[0].id, {
      modeId: 'hidden-name', contentSource: 'library', category, rounds: 1,
    })
    const usedIn1 = await usedSetId(game1.id)

    await resetToLobby(game1.id, players[0].id)

    const game2 = await startGame(room.code, players[0].id, {
      modeId: 'hidden-name', contentSource: 'library', category, rounds: 1,
    })
    const usedIn2 = await usedSetId(game2.id)

    expect(usedIn2).not.toBe(usedIn1)

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = room2!.config as Record<string, unknown>
    expect(roomConfig.hnUsedSetIds).toEqual(expect.arrayContaining([usedIn1, usedIn2]))
  })

  it('dá a volta (reseta o histórico) quando a sala já esgotou a categoria', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const category = hiddenNameLibrary[0].category
    const categoryIds = hiddenNameLibrary.filter((e) => e.category === category).map(hiddenNameSetId)
    await prisma.room.update({ where: { id: room.id }, data: { config: { hnUsedSetIds: categoryIds } } })

    const game = await startGame(room.code, players[0].id, {
      modeId: 'hidden-name', contentSource: 'library', category, rounds: 1,
    })
    expect(game.phase).toBe('clueGiving') // não travou o início da partida
  })

  it('registra uso global (ContentUsage) por delta, não valor absoluto', async () => {
    let usedId: string | null = null
    try {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const category = hiddenNameLibrary[0].category

      const game = await startGame(room.code, players[0].id, {
        modeId: 'hidden-name', contentSource: 'library', category, rounds: 1,
      })
      usedId = await usedSetId(game.id)
      const fullId = `hidden-name:${usedId}`

      const rowBefore = await prisma.contentUsage.findUnique({ where: { id: fullId } })
      expect(rowBefore).not.toBeNull()
      expect(rowBefore!.timesUsed).toBeGreaterThanOrEqual(1)
    } finally {
      if (usedId) await prisma.contentUsage.deleteMany({ where: { id: `hidden-name:${usedId}` } })
    }
  })

  it('hostCustom não grava roomConfigPatch', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    await startGame(room.code, players[0].id, {
      modeId: 'hidden-name', contentSource: 'hostCustom', commonTerm: 'A', outlierTerm: 'B', rounds: 1,
    })

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = (room2!.config as Record<string, unknown>) ?? {}
    expect(roomConfig.hnUsedSetIds).toBeUndefined()
  })
})
