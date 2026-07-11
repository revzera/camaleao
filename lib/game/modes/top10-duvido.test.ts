import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, submitAnswer, getPublicGameState } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

// Bug real de playtest: o 2º jogador não conseguia responder nem via a tela
// atualizar. A causa era só client-side (falta de fallback de polling, ver
// commit b9ffbe4), mas este teste garante que a lógica de turno do servidor
// em si nunca regride.
describe('top10-duvido — passagem de turno', () => {
  let roomId: string | null = null

  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('passa o turno pro próximo jogador vivo a cada resposta', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
    })
    expect(game.phase).toBe('answering')

    const state1 = await getPublicGameState(game.id)
    const first = state1!.currentTurnPlayerId!
    expect(players.some((p) => p.id === first)).toBe(true)

    await submitAnswer(game.id, first, 'resposta 1')
    const state2 = await getPublicGameState(game.id)
    expect(state2!.currentTurnPlayerId).not.toBeNull()
    expect(state2!.currentTurnPlayerId).not.toBe(first)

    const second = state2!.currentTurnPlayerId!
    await submitAnswer(game.id, second, 'resposta 2')
    const state3 = await getPublicGameState(game.id)
    expect(state3!.currentTurnPlayerId).not.toBe(second)
  })

  it('rejeita resposta de quem não é a vez', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
    })
    const state = await getPublicGameState(game.id)
    const notCurrent = players.find((p) => p.id !== state!.currentTurnPlayerId)!

    await expect(submitAnswer(game.id, notCurrent.id, 'fora de vez')).rejects.toThrow(/Não é a sua vez/)
  })

  it('resposta repetida (mesmo texto) fica marcada como inválida', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 3,
    })

    const state1 = await getPublicGameState(game.id)
    const first = state1!.currentTurnPlayerId!
    await submitAnswer(game.id, first, 'Item Repetido XYZ')

    const state2 = await getPublicGameState(game.id)
    const second = state2!.currentTurnPlayerId!
    await submitAnswer(game.id, second, 'Item Repetido XYZ')

    const answers = await prisma.answer.findMany({ where: { gameId: game.id }, orderBy: { order: 'asc' } })
    expect(answers).toHaveLength(2)
    expect(answers[1].valid).toBe(false)
  })
})
