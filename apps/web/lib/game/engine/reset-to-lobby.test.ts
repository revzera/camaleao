import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, resetToLobby } from './index'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

describe('resetToLobby', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('volta a sala pro lobby e marca o jogo como encerrado', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    const midGame = await prisma.room.findUnique({ where: { id: room.id } })
    expect(midGame?.status).toBe('IN_GAME')

    await resetToLobby(game.id, players[0].id)

    const after = await prisma.room.findUnique({ where: { id: room.id } })
    expect(after?.status).toBe('LOBBY')

    const gameAfter = await prisma.game.findUnique({ where: { id: game.id } })
    expect(gameAfter?.endedAt).not.toBeNull()
  })

  it('não mexe num endedAt que já existia (não sobrescreve o horário real de fim)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    const fixedEnd = new Date('2020-01-01T00:00:00Z')
    await prisma.game.update({ where: { id: game.id }, data: { endedAt: fixedEnd } })

    await resetToLobby(game.id, players[0].id)

    const gameAfter = await prisma.game.findUnique({ where: { id: game.id } })
    expect(gameAfter?.endedAt?.toISOString()).toBe(fixedEnd.toISOString())
  })

  it('só o host pode resetar', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    await expect(resetToLobby(game.id, players[1].id)).rejects.toThrow(/Apenas o host/)
  })
})
