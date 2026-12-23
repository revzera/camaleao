// Caminho completo do modo: engine, Postgres e rotas. As regras, caso a caso,
// estão em amigo-da-onca.test.ts (em memória).
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: vi.fn(() => ({ publish })) }))

import { prisma } from '@/lib/db/prisma'
import {
  startGame, submitCardVote, advanceReveal, getPublicGameState, resolveExpiredTimers, handlePlayerLeftGame,
} from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { jsonRequest, setSessionPlayer } from '../testing/route-helpers'
import { GET as getCard, POST as postVote } from '@/app/api/games/[id]/card-vote/route'
import { POST as postRelease } from '@/app/api/games/[id]/card-release/route'
import { POST as nextPhase } from '@/app/api/games/[id]/next-phase/route'

type Onca = {
  ballot: string; card: { text: string } | null; votedPlayerIds: string[]
  revoteCandidates: string[] | null; scores: Record<string, number>
}
const oncaOf = async (gameId: string) => {
  const state = await getPublicGameState(gameId)
  return { phase: state!.phase, onca: (state as unknown as { onca: Onca }).onca }
}

describe('amigo-da-onca no engine', { timeout: 90_000 }, () => {
  let roomId: string | null = null
  afterEach(async () => {
    publish.mockClear()
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  async function start(config: Record<string, unknown> = {}) {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const ids = players.map((p) => p.id)
    const game = await startGame(room.code, ids[0], { modeId: 'amigo-da-onca', contentSource: 'library', ...config })
    return { roomId: room.id, gameId: game.id, ids }
  }

  it('votos simultâneos contam todos, e a sala lembra das cartas que já saíram', async () => {
    const { roomId, gameId, ids } = await start()
    const { ballot } = (await oncaOf(gameId)).onca
    await Promise.all(ids.map((id) => submitCardVote(gameId, id, ids[1], ballot)))
    const after = await oncaOf(gameId)
    expect(after.phase).toBe('roundReveal')
    expect(after.onca.scores[ids[1]]).toBe(2)

    await advanceReveal(gameId, ids[0])
    expect((await oncaOf(gameId)).phase).toBe('cardVoting')
    const room = await prisma.room.findUnique({ where: { id: roomId } })
    expect((room!.config as { oncaUsedCardIds: string[] }).oncaUsedCardIds).toHaveLength(2)
  })

  it('a revota vencida fecha sozinha no próximo poll', async () => {
    const { gameId, ids } = await start()
    const { ballot } = (await oncaOf(gameId)).onca
    for (const id of ids) await submitCardVote(gameId, id, id, ballot)
    expect((await oncaOf(gameId)).onca.revoteCandidates).toHaveLength(3)

    const game = await prisma.game.findUnique({ where: { id: gameId } })
    await prisma.game.update({
      where: { id: gameId },
      data: { configSnap: { ...(game!.configSnap as object), turnExpiresAt: Date.now() - 1 } },
    })
    await resolveExpiredTimers(gameId)
    const after = await oncaOf(gameId)
    expect(after.phase).toBe('roundReveal')
    expect(Object.values(after.onca.scores)).toEqual([1, 1, 1])
  })

  it('rotas: carta só pro leitor, e nem carta nem voto saem no canal público', async () => {
    const { gameId, ids } = await start({ oncaReaderId: null })
    await prisma.game.delete({ where: { id: gameId } })
    const room = await prisma.room.findUnique({ where: { id: roomId! } })
    const game = await startGame(room!.code, ids[0], { modeId: 'amigo-da-onca', contentSource: 'library', oncaReaderId: ids[1] })
    const params = { params: Promise.resolve({ id: game.id }) }
    const url = `http://x/api/games/${game.id}/card-vote`

    expect((await oncaOf(game.id)).onca.card).toBeNull()
    setSessionPlayer(ids[2])
    expect((await (await getCard(jsonRequest(url, undefined, 'GET'), params)).json()).card).toBeNull()
    expect((await postRelease(jsonRequest(url), params)).status).toBe(400)
    setSessionPlayer(ids[1])
    expect((await (await getCard(jsonRequest(url, undefined, 'GET'), params)).json()).card.text).toMatch(/^Quem/)
    expect((await postRelease(jsonRequest(url), params)).status).toBe(200)

    const { ballot } = (await oncaOf(game.id)).onca
    expect((await postVote(jsonRequest(url, { targetId: ids[0], ballot }), params)).status).toBe(200)
    expect((await postVote(jsonRequest(url, { targetId: '' }), params)).status).toBe(400)
    expect((await (await getCard(jsonRequest(url, undefined, 'GET'), params)).json()).vote).toBe(ids[0])
    expect(publish.mock.calls).toEqual([
      ['phase:changed', { gameId: game.id, phase: 'cardVoting' }],
      ['vote:cast', { gameId: game.id }],
    ])

    // "Avançar fase" genérico não pode encerrar a partida no meio do voto.
    setSessionPlayer(ids[0])
    expect((await nextPhase(jsonRequest(url, {}), params)).status).toBe(400)

    // Saída no meio: abaixo do mínimo, encerra.
    await handlePlayerLeftGame(game.id, ids[2], { removePlayer: true })
    expect((await oncaOf(game.id)).phase).toBe('reveal')
  })
})
