import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, submitAnswer, submitChallenge, getPublicGameState } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

describe('top10-duvido — estrutura da revelação final', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('ao encerrar (1 jogador vivo), o resultado traz a lista completa e o log de quem disse o quê', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 1,
    })

    // Elimina jogadores um a um blefando e sendo duvidado, até sobrar 1.
    let phaseChanged: string | null = null
    for (let round = 0; round < 5 && !phaseChanged; round++) {
      const state = await getPublicGameState(game.id)
      const answerer = state!.currentTurnPlayerId
      if (!answerer) break
      const others = players.map((p) => p.id).filter((id) => id !== answerer)
      const stillAlive = others.filter((id) => (state!.livesByPlayer?.[id] ?? 0) > 0)
      if (stillAlive.length === 0) break
      await submitAnswer(game.id, answerer, `blefe inventado round${round} xyz${round}`)
      const res = await submitChallenge(game.id, stillAlive[0])
      if (res.phaseChanged) phaseChanged = res.phaseChanged
    }

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('reveal')

    const result = final?.result as {
      winner: string
      winnerPlayerIds?: string[]
      top10Reveal?: { title: string; targets: { rank: number; names: string[] }[]; log: { playerId: string; text: string }[] }
    } | null

    expect(result?.winner).toBe('players')
    expect(result?.winnerPlayerIds).toHaveLength(1)
    expect(result?.top10Reveal?.title).toBeTruthy()
    expect(result?.top10Reveal?.targets).toHaveLength(10)
    // Cada item revelado tem um rank de 1 a 10, sem repetir.
    const ranks = result!.top10Reveal!.targets.map((t) => t.rank).sort((a, b) => a - b)
    expect(ranks).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    // O log tem pelo menos as respostas que demos.
    expect(result!.top10Reveal!.log.length).toBeGreaterThan(0)
  })
})
