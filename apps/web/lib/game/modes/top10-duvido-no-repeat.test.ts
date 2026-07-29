import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, resetToLobby } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { top10Library } from '../content/library/top10'

async function usedListId(gameId: string): Promise<string> {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  const snap = game!.configSnap as Record<string, unknown>
  const title = snap.top10Title as string
  const list = top10Library.find((l) => l.title === title)
  if (!list) throw new Error(`Lista não encontrada pelo título: ${title}`)
  return list.id
}

describe('top10-duvido — anti-repetição de lista', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('não repete a mesma lista numa segunda partida na mesma sala', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const category = top10Library[0].category
    const categoryPoolSize = top10Library.filter((l) => l.category === category).length
    if (categoryPoolSize < 2) return // categoria com 1 lista só não dá pra testar

    const game1 = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido', contentSource: 'library', category, livesPerPlayer: 1,
    })
    const usedIn1 = await usedListId(game1.id)

    await resetToLobby(game1.id, players[0].id)

    const game2 = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido', contentSource: 'library', category, livesPerPlayer: 1,
    })
    const usedIn2 = await usedListId(game2.id)

    expect(usedIn2).not.toBe(usedIn1)

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = room2!.config as Record<string, unknown>
    expect(roomConfig.t10UsedListIds).toEqual(expect.arrayContaining([usedIn1, usedIn2]))
  })

  it('dá a volta (reseta o histórico) quando a sala já esgotou a categoria', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const category = top10Library[0].category
    const categoryIds = top10Library.filter((l) => l.category === category).map((l) => l.id)
    await prisma.room.update({ where: { id: room.id }, data: { config: { t10UsedListIds: categoryIds } } })

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido', contentSource: 'library', category, livesPerPlayer: 1,
    })
    expect(game.phase).toBe('answering') // não travou o início da partida
  })

  it('registra uso global (ContentUsage) por delta, não valor absoluto', async () => {
    let usedId: string | null = null
    try {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id

      const game = await startGame(room.code, players[0].id, {
        modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 1,
      })
      usedId = await usedListId(game.id)
      const fullId = `top10-duvido:${usedId}`

      const row = await prisma.contentUsage.findUnique({ where: { id: fullId } })
      expect(row).not.toBeNull()
      expect(row!.timesUsed).toBeGreaterThanOrEqual(1)
    } finally {
      if (usedId) await prisma.contentUsage.deleteMany({ where: { id: `top10-duvido:${usedId}` } })
    }
  })

  it('listId explícito do host não é afetado pela anti-repetição (respeita a escolha)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const chosen = top10Library[0]

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido', contentSource: 'library', listId: chosen.id, livesPerPlayer: 1,
    })
    const snap = (await prisma.game.findUnique({ where: { id: game.id } }))!.configSnap as Record<string, unknown>
    expect(snap.top10Title).toBe(chosen.title)

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = (room2!.config as Record<string, unknown>) ?? {}
    expect(roomConfig.t10UsedListIds).toBeUndefined()
  })

  it('hostCustom não grava roomConfigPatch', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const items = Array.from({ length: 10 }, (_, i) => `item ${i + 1}`).join('\n')

    await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido', contentSource: 'hostCustom', customItems: items, livesPerPlayer: 1,
    })

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = (room2!.config as Record<string, unknown>) ?? {}
    expect(roomConfig.t10UsedListIds).toBeUndefined()
  })
})
