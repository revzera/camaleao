import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, advancePhase, submitTeamAnswer, advanceReveal, getPublicGameState } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

function answerFor(question: { type: string }, teamIds: string[]): string {
  return question.type === 'player' ? teamIds[0] : 'resposta de teste'
}

async function answerRoundForBothTeams(gameId: string) {
  const state = await getPublicGameState(gameId)
  const teamIds = Object.keys(state!.teams!)
  const question = state!.currentQuestion!
  for (const teamId of teamIds) {
    const members = state!.teams![teamId]
    const memberIds = members.map((m) => m.playerId)
    const value = answerFor(question, memberIds)
    for (const m of members) {
      await submitTeamAnswer(gameId, m.playerId, value)
    }
  }
}

async function revealRoundToEnd(gameId: string, hostId: string): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const { phaseChanged } = await advanceReveal(gameId, hostId)
    if (phaseChanged) return phaseChanged
  }
  throw new Error('revealRoundToEnd: não convergiu')
}

describe('who-knows-you — rodadas e placar final', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('uma única rodada: todo mundo responde igual (matchCount = teamSize) e o placar reflete os pontos', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'who-knows-you',
      contentSource: 'library',
      teamsCount: 2,
      rounds: 1,
    })
    await advancePhase(game.id, players[0].id) // teamAssign -> teamAnswering

    await answerRoundForBothTeams(game.id)

    const afterAnswers = await prisma.game.findUnique({ where: { id: game.id } })
    expect(afterAnswers?.phase).toBe('roundReveal')

    const finalPhase = await revealRoundToEnd(game.id, players[0].id)
    expect(finalPhase).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('reveal')
    const result = final?.result as { winner: string; teamScores: Record<string, number> } | null
    // Ambos os times responderam igual (todos os membros combinaram) — os
    // dois times marcam o máximo de pontos da rodada, logo empatam (winner:
    // 'draw' é o resultado correto pra esse caso, não 'team').
    expect(result?.winner).toBe('draw')
    const scores = Object.values(result?.teamScores ?? {})
    expect(scores).toHaveLength(2)
    expect(scores.every((s) => s === scores[0])).toBe(true)
    expect(scores[0]).toBeGreaterThan(0)
  })

  it('duas rodadas: o placar acumula entre rodadas', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'who-knows-you',
      contentSource: 'library',
      teamsCount: 2,
      rounds: 2,
    })
    await advancePhase(game.id, players[0].id)

    // Rodada 1
    await answerRoundForBothTeams(game.id)
    const phase1 = await revealRoundToEnd(game.id, players[0].id)
    expect(phase1).toBe('teamAnswering') // ainda tem rodada 2

    const midGame = await prisma.game.findUnique({ where: { id: game.id } })
    const midSnap = midGame!.configSnap as Record<string, unknown>
    const scoresAfterRound1 = { ...(midSnap.teamScores as Record<string, number>) }
    expect(Object.values(scoresAfterRound1).some((s) => s > 0)).toBe(true)

    // Rodada 2
    await answerRoundForBothTeams(game.id)
    const phase2 = await revealRoundToEnd(game.id, players[0].id)
    expect(phase2).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { teamScores: Record<string, number> } | null
    // Placar final tem que ser MAIOR que o da rodada 1 (acumulou, não resetou).
    for (const teamId of Object.keys(scoresAfterRound1)) {
      expect(result!.teamScores[teamId]).toBeGreaterThanOrEqual(scoresAfterRound1[teamId])
    }
    const totalRound1 = Object.values(scoresAfterRound1).reduce((a, b) => a + b, 0)
    const totalFinal = Object.values(result!.teamScores).reduce((a, b) => a + b, 0)
    expect(totalFinal).toBeGreaterThan(totalRound1)
  })
})
