// Caminho completo do Ranking Maluco: engine, Postgres e rotas. As regras, caso
// a caso, estão em ranking-maluco.test.ts (em memória).
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: vi.fn(() => ({ publish })) }))

import { startGame, playRank, getPublicGameState } from '../engine'
import type { RankState } from './ranking-maluco'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { jsonRequest, setSessionPlayer } from '../testing/route-helpers'
import { GET as getMine, POST as postMove } from '@/app/api/games/[id]/ranking/route'
import { GET as getState } from '@/app/api/games/[id]/route'
import { GET as getMe } from '@/app/api/games/[id]/me/route'

const RIGHT = [0, 1, 2, 3, 4]
const SECRET = [3, 1, 4, 0, 2]
const view = async (gameId: string) => {
  const state = await getPublicGameState(gameId)
  return { phase: state!.phase as string, revealKey: state!.revealKey, rank: (state as unknown as { rank: RankState }).rank }
}

describe('ranking-maluco no engine', { timeout: 90_000 }, () => {
  let roomId: string | null = null
  afterEach(async () => {
    publish.mockClear()
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })
  async function start(rankStyle: string) {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Duda'])
    roomId = room.id
    const ids = players.map((p) => p.id)
    const game = await startGame(room.code, ids[0], { modeId: 'ranking-maluco', contentSource: 'library', rankLength: 'uma', rankStyle })
    return { gameId: game.id, ids }
  }

  it('ordens simultâneas contam todas, e dois toques em "Próxima" abrem uma rodada só', async () => {
    const { gameId, ids } = await start('prontas')
    const { rank } = await view(gameId)
    await Promise.all(ids.map((id) => playRank(gameId, id, { move: 'order', moment: rank.moment, order: RIGHT })))
    const after = await view(gameId)
    expect(after.phase).toBe('roundReveal')
    expect(ids.map((id) => after.rank.scores[id])).toEqual([7, 7, 7, 7])
    const next = { move: 'next', moment: after.rank.moment }
    await Promise.allSettled([playRank(gameId, ids[0], next), playRank(gameId, ids[0], next)])
    const second = await view(gameId)
    expect(second).toMatchObject({ phase: 'rankOrder', rank: { round: 2 } })
    expect(second.revealKey).not.toBe(after.revealKey)
  })

  it('nenhuma rota nem evento entrega o texto ou a ordem dos outros', async () => {
    const { gameId, ids } = await start('escritas')
    const params = { params: Promise.resolve({ id: gameId }) }
    const url = `http://x/api/games/${gameId}/ranking`
    const { rank } = await view(gameId)
    const [spy, writer, third] = ids.filter((id) => id !== rank.ownerId)
    const post = async (id: string, body: object) => { setSessionPlayer(id); return postMove(jsonRequest(url, { moment: rank.moment, ...body }), params) }
    const seenBy = async (id: string) => {
      setSessionPlayer(id)
      const all = await Promise.all([getMine, getState, getMe].map((get) => get(jsonRequest(url, undefined, 'GET'), params)))
      return JSON.stringify(await Promise.all(all.map((r) => r.json())))
    }
    expect((await post(writer, { move: 'write', text: 'ZZ Segredo' })).status).toBe(200)
    expect(await seenBy(spy)).not.toContain('ZZ Segredo')
    expect(await seenBy(writer)).toContain('ZZ Segredo')
    for (const id of [spy, third]) await post(id, { move: 'write', text: `Coisa ${id}` })
    expect((await view(gameId)).phase).toBe('rankOrder')
    expect((await post(rank.ownerId, { move: 'order', order: [0, 0, 1, 2, 3] })).status).toBe(400)
    expect(await (await post(rank.ownerId, { move: 'order', order: SECRET })).json()).toEqual({ phaseChanged: null })
    const seen = await seenBy(spy)
    expect(seen).not.toContain(JSON.stringify(SECRET))
    expect(seen).not.toMatch(/authorId|rankOrders|rankWritten/)
    for (const [, payload] of publish.mock.calls) expect(Object.keys(payload).sort()).toEqual(['gameId', 'phase'])
  })
})
