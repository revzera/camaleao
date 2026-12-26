import { afterEach, describe, expect, it } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { advancePhase, getPublicGameState, startGame, submitVote } from './index'
import { cleanupTestRoom, createTestRoom, playThroughClueGiving } from '../testing/db-helpers'

/** A TV mostra o estado público pra sala inteira, impostor incluído. */
describe('estado público dos modos de impostor não conta o segredo', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  const configs = [
    { modeId: 'word-hint', customWord: 'Zanzibar', customHint: 'Quixada', secret: /Zanzibar|Quixada|impostor"|civilian/ },
    { modeId: 'hidden-name', commonTerm: 'Zanzibar', outlierTerm: 'Quixada', secret: /Zanzibar|Quixada|impostor"|civilian/ },
  ]
  for (const { secret, ...config } of configs) {
    it(config.modeId, async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const host = players[0].id
      const game = await startGame(room.code, host, { ...config, contentSource: 'hostCustom', rounds: 1, winRule: 'IMPOSTOR_VOTED_LOSES' } as never)
      const check = async (phase: string) => {
        const state = await getPublicGameState(game.id)
        expect(state?.phase).toBe(phase)
        expect(state?.result).toBeNull()
        expect(JSON.stringify(state)).not.toMatch(secret)
      }
      await check('clueGiving')
      await playThroughClueGiving(game.id)
      await check('discussion')
      await advancePhase(game.id, host)
      await submitVote(game.id, players[1].id, players[2].id)
      await check('voting')
      const voting = await getPublicGameState(game.id)
      expect(voting?.votedPlayerIds).toEqual([players[1].id])
      expect(JSON.stringify(voting)).not.toContain('targetId')
      await advancePhase(game.id, host)
      const end = await getPublicGameState(game.id)
      expect(JSON.stringify(end)).toMatch(/Zanzibar/)
      expect(await prisma.assignment.count({ where: { gameId: game.id, role: 'impostor' } })).toBe(1)
    })
  }
})
