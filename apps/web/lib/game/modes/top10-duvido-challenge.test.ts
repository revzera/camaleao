import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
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
