import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

describe('word-hint — contentSource hostCustom', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('usa a palavra/dica digitadas pelo host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'hostCustom',
      customWord: 'Torre Eiffel',
      customHint: 'ponto turístico famoso',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const civilian = assignments.find((a) => a.role === 'civilian')!
    const impostor = assignments.find((a) => a.role === 'impostor')!
    expect((civilian.secret as { word: string }).word).toBe('Torre Eiffel')
    expect((impostor.secret as { hint: string }).hint).toBe('ponto turístico famoso')
  })

  it('exige palavra e dica no modo hostCustom', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    await expect(
      startGame(room.code, players[0].id, {
        modeId: 'word-hint',
        contentSource: 'hostCustom',
        rounds: 1,
      }),
    ).rejects.toThrow(/obrigatórios/)
  })
})
