import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { actMs } from '@/components/tv/top10-timing'
import { startGame, submitAnswer, submitChallenge, getPublicGameState } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

interface MatchTarget { id: string; names: string[] }

async function getTop10Targets(gameId: string): Promise<MatchTarget[]> {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  const snap = game!.configSnap as Record<string, unknown>
  return (snap.top10Targets as MatchTarget[]) ?? []
}

describe('top10-duvido — duvidar (challenge)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('duvidar de uma resposta verdadeira: quem duvidou perde a vida', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
    })

    const targets = await getTop10Targets(game.id)
    const state = await getPublicGameState(game.id)
    const answerer = state!.currentTurnPlayerId!
    await submitAnswer(game.id, answerer, targets[0].names[0]) // resposta verdadeira

    const challenger = players.find((p) => p.id !== answerer)!.id
    await submitChallenge(game.id, challenger)

    const finalState = await getPublicGameState(game.id)
    expect(finalState!.livesByPlayer?.[challenger]).toBe(1) // 2 - 1
    expect(finalState!.livesByPlayer?.[answerer]).toBe(2) // intacto
  })

  it('duvidar de um blefe: quem blefou perde a vida', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
    })

    const state = await getPublicGameState(game.id)
    const answerer = state!.currentTurnPlayerId!
    await submitAnswer(game.id, answerer, 'Um blefe completamente inventado, quase certamente fora da lista xyz123')

    const challenger = players.find((p) => p.id !== answerer)!.id
    await submitChallenge(game.id, challenger)

    const finalState = await getPublicGameState(game.id)
    expect(finalState!.livesByPlayer?.[answerer]).toBe(1) // perdeu por blefar
    expect(finalState!.livesByPlayer?.[challenger]).toBe(2) // intacto
  })

  it('quem duvidou só aparece no estado público depois do duvido, e nada mais vaza', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 3 })
    const [first, second] = await getTop10Targets(game.id)
    const answerer = (await getPublicGameState(game.id))!.currentTurnPlayerId!
    await submitAnswer(game.id, answerer, first.names[0])
    expect((await getPublicGameState(game.id))!.answers[0]).toMatchObject({ challenged: false, valid: null, challengedBy: null })

    const challenger = players.find((p) => p.id !== answerer)!.id
    await submitChallenge(game.id, challenger)
    const state = (await getPublicGameState(game.id))!
    expect(state.answers[0]).toMatchObject({ challenged: true, valid: true, challengedBy: challenger })
    expect(Object.keys(state.answers[0]).sort()).toEqual(['challenged', 'challengedBy', 'nick', 'order', 'playerId', 'text', 'valid'])
    expect(JSON.stringify(state)).not.toMatch(/matchedItem|top10Targets/)
    expect(JSON.stringify(state)).not.toContain(JSON.stringify(second.names[0]))
  })

  it.each([
    ['ligada', () => ({ tv: true, tvSeenAt: Date.now() }), actMs('doubt')],
    ['desligada', () => ({ tv: true, tvSeenAt: 0 }), 0],
    ['nenhuma', () => ({}), 0],
  ])('TV %s: o prazo de quem está na vez depois do duvido', async (_name, tv, extra) => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 3, answerTimeSec: 45 })
    const { config } = await prisma.room.findUniqueOrThrow({ where: { id: room.id } })
    await prisma.room.update({ where: { id: room.id }, data: { config: { ...(config as object), ...tv() } } })
    const answerer = (await getPublicGameState(game.id))!.currentTurnPlayerId!
    await submitAnswer(game.id, answerer, 'blefe inventado xyz123')
    const before = (await getPublicGameState(game.id))!
    // Duvida quem não está na vez: o prazo de quem está continua, só com o acréscimo.
    const other = players.find((p) => p.id !== answerer && p.id !== before.currentTurnPlayerId)!.id
    await submitChallenge(game.id, other)
    const after = (await getPublicGameState(game.id))!
    expect(after.currentTurnPlayerId).toBe(before.currentTurnPlayerId)
    expect(after.turnExpiresAt! - before.turnExpiresAt!).toBe(extra)
  })

  it('TV ligada: se quem duvidou era a vez, a próxima pessoa também ganha o tempo da cena', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 3, answerTimeSec: 45 })
    const { config } = await prisma.room.findUniqueOrThrow({ where: { id: room.id } })
    await prisma.room.update({ where: { id: room.id }, data: { config: { ...(config as object), tv: true, tvSeenAt: Date.now() } } })
    await submitAnswer(game.id, (await getPublicGameState(game.id))!.currentTurnPlayerId!, 'blefe inventado xyz123')
    const turn = (await getPublicGameState(game.id))!.currentTurnPlayerId!
    const start = Date.now()
    await submitChallenge(game.id, turn)
    const after = (await getPublicGameState(game.id))!
    expect(after.currentTurnPlayerId).not.toBe(turn)
    expect(after.turnExpiresAt!).toBeGreaterThanOrEqual(start + 45_000 + actMs('doubt'))
  })

  it('não pode duvidar da própria resposta', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 2,
    })
    const state = await getPublicGameState(game.id)
    const answerer = state!.currentTurnPlayerId!
    await submitAnswer(game.id, answerer, 'qualquer resposta')

    await expect(submitChallenge(game.id, answerer)).rejects.toThrow(/própria resposta/)
  })

  it('reduzir a 1 jogador vivo encerra a partida sozinho (vai pra reveal)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'top10-duvido',
      contentSource: 'library',
      livesPerPlayer: 1, // 1 vida — qualquer duvido perdido já elimina
    })

    // 1ª eliminação: ainda sobram 2 vivos, o jogo continua.
    const state1 = await getPublicGameState(game.id)
    const answerer1 = state1!.currentTurnPlayerId!
    const challenger1 = players.find((p) => p.id !== answerer1)!.id
    await submitAnswer(game.id, answerer1, 'Um blefe inventado xyz789, quase certo que não bate com nada')
    const res1 = await submitChallenge(game.id, challenger1)
    expect(res1.phaseChanged).toBeNull()

    // 2ª eliminação: só sobra 1 vivo — encerra sozinho.
    const state2 = await getPublicGameState(game.id)
    const eliminatedId = Object.entries(state2!.livesByPlayer ?? {}).find(([, v]) => v <= 0)![0]
    const livingIds = players.map((p) => p.id).filter((id) => id !== eliminatedId)
    const answerer2 = state2!.currentTurnPlayerId!
    const challenger2 = livingIds.find((id) => id !== answerer2)!
    await submitAnswer(game.id, answerer2, 'Outro blefe inventado abc456, também fora da lista')
    const res2 = await submitChallenge(game.id, challenger2)
    expect(res2.phaseChanged).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('reveal')
    expect(final?.result).not.toBeNull()
  })
})
