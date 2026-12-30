// Caminho completo do Stop: engine, Postgres e rotas.
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: vi.fn(() => ({ publish })) }))

import { prisma } from '@/lib/db/prisma'
import { startGame, playStop, getPublicGameState } from '../engine'
import type { StopState } from './stop'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { jsonRequest, setSessionPlayer } from '../testing/route-helpers'
import { GET as getMine, POST as postMove } from '@/app/api/games/[id]/stop/route'

const FULL = ['Maria', 'Milho', 'Manaus', 'Macaco']
const view = async (gameId: string) => {
  const state = await getPublicGameState(gameId)
  return { state, phase: state!.phase as string, stop: (state as unknown as { stop: StopState }).stop }
}
const patch = async (gameId: string, change: Record<string, unknown>) => {
  const game = await prisma.game.findUniqueOrThrow({ where: { id: gameId } })
  await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...(game.configSnap as object), ...change } as object } })
}

describe('stop no engine', { timeout: 90_000 }, () => {
  let roomId: string | null = null
  afterEach(async () => {
    publish.mockClear()
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })
  async function writing() {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const ids = players.map((p) => p.id)
    const game = await startGame(room.code, ids[0], { modeId: 'stop', contentSource: 'library', stopThemes: ['Nome', 'Comida', 'Lugar', 'Animal'], stopRounds: 3 })
    await patch(game.id, { stopLetters: ['M', 'C', 'P'] })
    await playStop(game.id, ids[0], { move: 'draw', moment: '1.0' })
    await patch(game.id, { stopStartsAt: Date.now() - 1 })
    return { gameId: game.id, ids }
  }

  it('dois STOP ao mesmo tempo: um só para a rodada, e as respostas dos dois valem', async () => {
    const { gameId, ids } = await writing()
    await Promise.all([ids[1], ids[2]].map((id) => playStop(gameId, id, { move: 'stop', moment: '1.0', answers: FULL })))
    expect((await view(gameId)).phase).toBe('stopCollect')
    await playStop(gameId, ids[0], { move: 'hand', moment: '1.0', answers: ['Marta'] })
    const { phase, stop } = await view(gameId)
    expect(phase).toBe('stopCheck')
    expect(stop.check!.rows.map((r) => r.points)).toEqual([10, 5, 5])
  })

  it('o prazo vence sozinho: recolhe e abre a conferência', async () => {
    const { gameId } = await writing()
    await patch(gameId, { turnExpiresAt: Date.now() - 1 })
    expect((await view(gameId)).phase).toBe('stopCollect')
    await patch(gameId, { turnExpiresAt: Date.now() - 1 })
    expect((await view(gameId)).phase).toBe('stopCheck')
  })

  it('pela rota: guarda sem mostrar o texto, avisa só quando a contagem muda e recusa jogada torta', async () => {
    const { gameId, ids } = await writing()
    const params = { params: Promise.resolve({ id: gameId }) }
    const post = (body: unknown) => postMove(jsonRequest(`http://localhost/api/games/${gameId}/stop`, body), params)
    setSessionPlayer(ids[1])
    expect((await post({ move: 'fill', moment: '1.0', answers: ['Zuleica'] })).status).toBe(200)
    expect((await post({ move: 'fill', moment: '1.0', answers: ['Zuleide'] })).status).toBe(200)
    expect(publish).toHaveBeenCalledTimes(1)
    const { state, stop } = await view(gameId)
    expect(stop.filled![ids[1]]).toBe(1)
    expect(JSON.stringify([state, publish.mock.calls])).not.toContain('Zule')
    expect(await (await getMine(jsonRequest('http://localhost', {}), params)).json()).toEqual({ answers: ['Zuleide', '', '', ''] })
    expect((await post({ move: 'close', moment: '1.0' })).status).toBe(400)
    expect((await post({ move: 'fill', moment: '1.0', answers: ['x'.repeat(200)] })).status).toBe(400)
  })
})
