import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, resetToLobby } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { wordHintEntryId } from '../content/library/word-hint'

async function usedWordId(gameId: string): Promise<string> {
  const assignments = await prisma.assignment.findMany({ where: { gameId } })
  const civilian = assignments.find((a) => a.role === 'civilian')!
  const secret = civilian.secret as { word: string }
  return wordHintEntryId({ word: secret.word, hint: '', category: '' })
}

describe('word-hint — anti-repetição de palavra', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('não repete a palavra numa segunda partida na mesma sala', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game1 = await startGame(room.code, players[0].id, {
      modeId: 'word-hint', contentSource: 'library', category: 'lugar', rounds: 1,
    })
    const usedIn1 = await usedWordId(game1.id)

    await resetToLobby(game1.id, players[0].id)

    const game2 = await startGame(room.code, players[0].id, {
      modeId: 'word-hint', contentSource: 'library', category: 'lugar', rounds: 1,
    })
    const usedIn2 = await usedWordId(game2.id)

    expect(usedIn2).not.toBe(usedIn1)

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = room2!.config as Record<string, unknown>
    expect(roomConfig.whUsedWordIds).toEqual(expect.arrayContaining([usedIn1, usedIn2]))
  })

  it('dá a volta (reseta o histórico) quando a sala já esgotou a categoria', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const { wordHintLibrary } = await import('../content/library/word-hint')
    const categoryIds = wordHintLibrary.filter((e) => e.category === 'lugar').map(wordHintEntryId)
    await prisma.room.update({ where: { id: room.id }, data: { config: { whUsedWordIds: categoryIds } } })

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint', contentSource: 'library', category: 'lugar', rounds: 1,
    })
    expect(game.phase).toBe('clueGiving') // não travou o início da partida
  })

  it('registra uso global (ContentUsage) por delta, não valor absoluto', async () => {
    let usedId: string | null = null
    try {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id

      const beforeRows = await prisma.contentUsage.findMany({ where: { id: { startsWith: 'word-hint:' } } })
      const beforeMap = new Map(beforeRows.map((r) => [r.id, r.timesUsed]))

      const game = await startGame(room.code, players[0].id, {
        modeId: 'word-hint', contentSource: 'library', category: 'lugar', rounds: 1,
      })
      usedId = await usedWordId(game.id)
      const fullId = `word-hint:${usedId}`

      const row = await prisma.contentUsage.findUnique({ where: { id: fullId } })
      expect(row).not.toBeNull()
      const before = beforeMap.get(fullId) ?? 0
      expect(row!.timesUsed).toBeGreaterThan(before)
    } finally {
      if (usedId) await prisma.contentUsage.deleteMany({ where: { id: `word-hint:${usedId}` } })
    }
  })

  it('hostCustom não grava roomConfigPatch (só a biblioteca automática usa anti-repetição)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    await startGame(room.code, players[0].id, {
      modeId: 'word-hint', contentSource: 'hostCustom', customWord: 'Palavra Teste', customHint: 'dica teste', rounds: 1,
    })

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = (room2!.config as Record<string, unknown>) ?? {}
    expect(roomConfig.whUsedWordIds).toBeUndefined()
  })
})
