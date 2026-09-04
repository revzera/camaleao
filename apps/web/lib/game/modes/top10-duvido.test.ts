import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { startGame, submitAnswer, submitChallenge, getPublicGameState, resolveExpiredTimers } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

const j = (v: unknown) => v as unknown as Prisma.InputJsonValue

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

describe('top10-duvido — timer opcional por turno', () => {
  let roomId: string | null = null

  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('sem host escolher tempo, o turno não tem deadline', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
    })

    const state = await getPublicGameState(game.id)
    expect(state?.turnExpiresAt).toBeNull()
  })

  it('host escolhe um tempo: cada turno novo (resposta e duvido) recebe um novo deadline', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
      answerTimeSec: 45,
    })

    const state1 = await getPublicGameState(game.id)
    expect(state1?.answerTimeSec).toBe(45)
    expect(typeof state1?.turnExpiresAt).toBe('number')
    const firstDeadline = state1!.turnExpiresAt!

    await submitAnswer(game.id, state1!.currentTurnPlayerId!, 'resposta 1')
    const state2 = await getPublicGameState(game.id)
    expect(typeof state2?.turnExpiresAt).toBe('number')
    expect(state2!.turnExpiresAt).not.toBe(firstDeadline)
  })

  it('turno vencido custa 1 vida de quem estava na vez e pula pro próximo jogador vivo', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
      answerTimeSec: 45,
    })

    const before = await getPublicGameState(game.id)
    const first = before!.currentTurnPlayerId!
    const livesBefore = before!.livesByPlayer?.[first] ?? 0

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = dbGame!.configSnap as Record<string, unknown>
    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() - 1000 }) },
    })

    await resolveExpiredTimers(game.id)

    const after = await getPublicGameState(game.id)
    expect(after?.currentTurnPlayerId).not.toBe(first)
    expect(after?.livesByPlayer?.[first]).toBe(livesBefore - 1)
    expect(await prisma.answer.count({ where: { gameId: game.id } })).toBe(0)
    expect(typeof after?.turnExpiresAt).toBe('number')
  })

  it('turno vencido que zera a última vida de quem estava na vez encerra a partida (reveal)', async () => {
    // hostCustom: o host vira dealer (não joga), deixando só 2 respondentes
    // elegíveis — com 1 vida cada, eliminar um já encerra a partida.
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'hostCustom',
      customItems: Array.from({ length: 10 }, (_, i) => `Item ${i + 1}`).join('\n'),
      livesPerPlayer: 1,
      answerTimeSec: 45,
    })

    const before = await getPublicGameState(game.id)
    const first = before!.currentTurnPlayerId!

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = dbGame!.configSnap as Record<string, unknown>
    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() - 1000 }) },
    })

    await resolveExpiredTimers(game.id)

    const after = await prisma.game.findUnique({ where: { id: game.id } })
    expect(after?.phase).toBe('reveal')
    expect(after?.result).not.toBeNull()

    const state = after!.configSnap as Record<string, unknown>
    const lives = state.livesByPlayer as Record<string, number>
    expect(lives[first]).toBe(0)
  })

  it('duvidar de quem estava na vez também renova o deadline pro próximo turno', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
      answerTimeSec: 45,
    })

    const state1 = await getPublicGameState(game.id)
    const first = state1!.currentTurnPlayerId!
    await submitAnswer(game.id, first, 'resposta qualquer')

    const state2 = await getPublicGameState(game.id)
    const second = state2!.currentTurnPlayerId!
    const deadlineBeforeChallenge = state2!.turnExpiresAt!

    await submitChallenge(game.id, second)

    const state3 = await getPublicGameState(game.id)
    expect(state3?.currentTurnPlayerId).not.toBe(second)
    expect(typeof state3?.turnExpiresAt).toBe('number')
    expect(state3!.turnExpiresAt).not.toBe(deadlineBeforeChallenge)
  })
})
