// Caminho completo do Quem Dá Menos: engine, Postgres e rotas.
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: vi.fn(() => ({ publish })) }))

import { prisma } from '@/lib/db/prisma'
import { startGame, playLeilao, getPublicGameState } from '../engine'
import type { LeilaoState } from './quem-da-menos'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { jsonRequest, setSessionPlayer } from '../testing/route-helpers'
import { GET as getMine, POST as postMove } from '@/app/api/games/[id]/leilao/route'

const WORDS = ['Alfabeto', 'Betoneira', 'Gamela', 'Deltoide', 'Epsilon', 'Zetafone', 'Tetaedro']
const view = async (gameId: string) => {
  const state = await getPublicGameState(gameId)
  return { state, phase: state!.phase as string, leilao: (state as unknown as { leilao: LeilaoState }).leilao }
}
const patch = async (gameId: string, change: Record<string, unknown>) => {
  const game = await prisma.game.findUniqueOrThrow({ where: { id: gameId } })
  await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...(game.configSnap as object), ...change } as object } })
}

describe('quem dá menos no engine', { timeout: 90_000 }, () => {
  let roomId: string | null = null
  afterEach(async () => {
    publish.mockClear()
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })
  async function bidding() {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Duda'])
    roomId = room.id
    const [ana, bia, caio, duda] = players.map((p) => p.id)
    const game = await startGame(room.code, ana, { modeId: 'quem-da-menos', contentSource: 'library' })
    await patch(game.id, { leilaoTeams: [{ pivotId: bia, playerIds: [ana, bia] }, { pivotId: duda, playerIds: [caio, duda] }], leilaoWords: WORDS, leilaoFirst: 0 })
    await playLeilao(game.id, ana, { move: 'begin', moment: '0.0.0.0' })
    return { gameId: game.id, ana, bia, caio, duda }
  }

  it('dois lances ao mesmo tempo: só um vale', async () => {
    const { gameId, ana } = await bidding()
    await Promise.all([4, 3].map((n) => playLeilao(gameId, ana, { move: 'bid', n, moment: '0.0.0.0' })))
    expect((await view(gameId)).leilao.bids).toHaveLength(1)
  })

  it('os prazos vencem sozinhos: lance de 5, dúvida e dica perdida', async () => {
    const { gameId } = await bidding()
    await patch(gameId, { turnExpiresAt: Date.now() - 1 })
    expect((await view(gameId)).leilao.top).toBe(5)
    await patch(gameId, { turnExpiresAt: Date.now() - 1 })
    expect((await view(gameId)).phase).toBe('leilaoClue')
    await patch(gameId, { turnExpiresAt: Date.now() - 1 })
    expect((await view(gameId)).leilao.playing!.clue).toBe(2)
  })

  it('pela rota: a lista só vai pra quem pode ver, e nunca pro canal da sala', async () => {
    const { gameId, ana, bia } = await bidding()
    const params = { params: Promise.resolve({ id: gameId }) }
    const post = (body: unknown) => postMove(jsonRequest(`http://localhost/api/games/${gameId}/leilao`, body), params)
    const list = async (id: string) => { setSessionPlayer(id); return (await getMine(jsonRequest('http://localhost', {}), params)).json() }
    expect(await list(ana)).toEqual({ words: WORDS })
    expect(await list(bia)).toEqual({ words: null })
    expect((await post({ move: 'bid', n: 3, moment: '0.0.0.0' })).status).toBe(400)
    setSessionPlayer(ana)
    expect((await post({ move: 'bid', n: 9, moment: '0.0.0.0' })).status).toBe(400)
    expect((await post({ move: 'bid', n: 1, moment: '0.0.0.0' })).status).toBe(200)
    const { state, phase } = await view(gameId)
    expect(phase).toBe('leilaoClue')
    const seen = JSON.stringify([state, publish.mock.calls])
    for (const word of WORDS) expect(seen).not.toContain(word)
  })
})
