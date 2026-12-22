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

  it('turno vencido custa 1 vida de quem estava na vez e passa pro próximo', async () => {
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
    const livesBefore = before!.livesByPlayer?.[first]

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = dbGame!.configSnap as Record<string, unknown>
    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() - 1000 }) },
    })

    await resolveExpiredTimers(game.id)

    const after = await getPublicGameState(game.id)
    expect(after?.currentTurnPlayerId).not.toBe(first)
    expect(after?.livesByPlayer?.[first]).toBe(livesBefore! - 1)
    expect(await prisma.answer.count({ where: { gameId: game.id } })).toBe(0)
    expect(typeof after?.turnExpiresAt).toBe('number')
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

describe('top10-duvido — fim da partida', () => {
  let roomId: string | null = null

  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  const getSnap = async (gameId: string) =>
    (await prisma.game.findUniqueOrThrow({ where: { id: gameId } })).configSnap as Record<string, unknown>

  async function start(extra: Record<string, unknown>) {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2, ...extra,
    })
    return { room, players, gameId: game.id }
  }

  /** Cada um, na sua vez, diz um item verdadeiro até a lista acabar. */
  async function completeList(gameId: string) {
    const targets = (await getSnap(gameId)).top10Targets as { names: string[] }[]
    for (const t of targets) {
      const state = await getPublicGameState(gameId)
      await submitAnswer(gameId, state!.currentTurnPlayerId!, t.names[0])
    }
  }

  async function setLives(gameId: string, lives: Record<string, number>) {
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: j({ ...(await getSnap(gameId)), livesByPlayer: lives }) } })
  }

  it('tempo esgotado na última vida do penúltimo vivo encerra a partida', async () => {
    const { players, gameId } = await start({ answerTimeSec: 45 })
    const current = (await getPublicGameState(gameId))!.currentTurnPlayerId!
    const other = players.find((p) => p.id !== current)!.id
    await setLives(gameId, { ...Object.fromEntries(players.map((p) => [p.id, 0])), [current]: 1, [other]: 1 })
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: j({ ...(await getSnap(gameId)), turnExpiresAt: Date.now() - 1 }) } })

    await resolveExpiredTimers(gameId)

    const state = await getPublicGameState(gameId)
    expect(state?.phase).toBe('reveal')
    expect(state?.result).toMatchObject({ winner: 'players', winnerPlayerIds: [other] })
  })

  it('"fim da lista": saiu o décimo item, ganha quem tem mais vidas', async () => {
    const { players, gameId } = await start({ top10EndRule: 'list' })
    await setLives(gameId, { [players[0].id]: 1, [players[1].id]: 2, [players[2].id]: 1 })
    await completeList(gameId)

    const state = await getPublicGameState(gameId)
    expect(state?.phase).toBe('reveal')
    expect(state?.result).toMatchObject({ winner: 'players', winnerPlayerIds: [players[1].id] })
  })

  it('"fim da lista" com empate de vidas: dividem a vitória', async () => {
    const { players, gameId } = await start({ top10EndRule: 'list' })
    await completeList(gameId)

    const result = (await getPublicGameState(gameId))?.result as unknown as { winnerPlayerIds: string[] }
    expect(result.winnerPlayerIds.sort()).toEqual(players.map((p) => p.id).sort())
  })

  it('"até acabar as vidas": vem outra lista, com as mesmas vidas e a vez seguindo', async () => {
    const { room, players, gameId } = await start({})
    const before = await getSnap(gameId)
    const lives = { [players[0].id]: 1, [players[1].id]: 2, [players[2].id]: 1 }
    await setLives(gameId, lives)
    await completeList(gameId)

    const after = await getSnap(gameId)
    const state = await getPublicGameState(gameId)
    expect(state?.phase).toBe('answering')
    expect(state?.top10ListNumber).toBe(2)
    expect(state?.top10Title).not.toBe(before.top10Title)
    expect(state?.livesByPlayer).toEqual(lives)
    expect(state?.pendingAnswer).toBeNull()
    expect(state?.answers).toEqual([])
    expect(state?.currentTurnPlayerId).not.toBeNull()

    // A próxima partida da sala não repete nenhuma das duas.
    const config = (await prisma.room.findUniqueOrThrow({ where: { id: room.id } })).config as Record<string, unknown>
    expect(config.t10UsedListIds).toEqual(after.top10UsedIds)
    expect(after.top10UsedIds).toHaveLength(2)
  })

  it('item com o mesmo nome na lista nova não conta como repetido', async () => {
    const { gameId } = await start({})
    const old = (await getSnap(gameId)).top10Targets as { id: string; names: string[] }[]
    await completeList(gameId)
    const snap = await getSnap(gameId)
    const targets = [{ id: old[0].id, names: old[0].names }, ...(snap.top10Targets as object[]).slice(1)]
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: j({ ...snap, top10Targets: targets }) } })

    await submitAnswer(gameId, snap.currentTurnPlayerId as string, old[0].names[0])
    const last = await prisma.answer.findFirstOrThrow({ where: { gameId }, orderBy: { order: 'desc' } })
    expect(last.valid).toBe(true)
  })

  it('itens parecidos são respostas diferentes: PlayStation, 2, 3 e 4', async () => {
    const { gameId } = await start({ top10EndRule: 'list', listId: 'consoles-mais-vendidos' })
    await completeList(gameId)
    const answers = await prisma.answer.findMany({ where: { gameId } })
    expect(answers.map((a) => a.valid)).toEqual(Array(10).fill(true))
    expect((await getPublicGameState(gameId))?.phase).toBe('reveal')
  })
})
