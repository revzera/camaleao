// Caminho completo do Na Medida: engine, Postgres e rotas. As regras, caso a
// caso, estão em na-medida.test.ts (em memória).
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: vi.fn(() => ({ publish })) }))

import { prisma } from '@/lib/db/prisma'
import { startGame, playMedida, getPublicGameState, handlePlayerLeftGame } from '../engine'
import type { MedidaState } from './na-medida'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { jsonRequest, setSessionPlayer } from '../testing/route-helpers'
import { GET as getMine, POST as postMove } from '@/app/api/games/[id]/medida/route'
import { GET as getState } from '@/app/api/games/[id]/route'
import { GET as getMe } from '@/app/api/games/[id]/me/route'
import { POST as nextPhase } from '@/app/api/games/[id]/next-phase/route'

const view = async (gameId: string) => {
  const state = await getPublicGameState(gameId)
  return { phase: state!.phase as string, revealKey: state!.revealKey, medida: (state as unknown as { medida: MedidaState }).medida }
}
const snapOf = async (gameId: string) =>
  (await prisma.game.findUnique({ where: { id: gameId } }))!.configSnap as Record<string, unknown>

describe('na-medida no engine', { timeout: 90_000 }, () => {
  let roomId: string | null = null
  afterEach(async () => {
    publish.mockClear()
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  async function start() {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Duda'])
    roomId = room.id
    const ids = players.map((p) => p.id)
    const game = await startGame(room.code, ids[0], { modeId: 'na-medida', contentSource: 'library', medidaLength: 'uma' })
    return { roomId: room.id, gameId: game.id, ids }
  }

  it('ponteiros simultâneos contam todos, e dois toques em "Próxima" abrem uma rodada só', async () => {
    const { roomId, gameId, ids } = await start()
    const { medida } = await view(gameId)
    const others = ids.filter((id) => id !== medida.medidorId)
    await playMedida(gameId, medida.medidorId, { move: 'clue', moment: medida.moment, text: 'Cantar no karaokê' })
    const { medidaTarget } = await snapOf(gameId)
    await Promise.all(others.map((id) => playMedida(gameId, id, { move: 'place', moment: medida.moment, value: medidaTarget })))
    const after = await view(gameId)
    expect(after.phase).toBe('roundReveal')
    expect(ids.map((id) => after.medida.scores[id])).toEqual([4, 4, 4, 4])

    const next = { move: 'next', moment: after.medida.moment }
    await Promise.allSettled([playMedida(gameId, ids[0], next), playMedida(gameId, ids[0], next)])
    const second = await view(gameId)
    expect(second.phase).toBe('medidaClue')
    expect(second.medida.round).toBe(2)
    expect(second.medida.medidorId).not.toBe(medida.medidorId)
    expect(second.revealKey).not.toBe(after.revealKey)
    const room = await prisma.room.findUnique({ where: { id: roomId } })
    expect((room!.config as { medidaUsedIds: string[] }).medidaUsedIds).toHaveLength(2)
  })

  it('nenhuma rota nem evento entrega o ponto nem o ponteiro dos outros', async () => {
    const { gameId, ids } = await start()
    const params = { params: Promise.resolve({ id: gameId }) }
    const url = `http://x/api/games/${gameId}/medida`
    const { medida } = await view(gameId)
    const [spy, other] = ids.filter((id) => id !== medida.medidorId)
    const pair = { id: 'zz-esquerda--zz-direita', left: 'ZZ Esquerda', right: 'ZZ Direita' }
    const secretTarget = 73
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...(await snapOf(gameId)), medidaPair: pair, medidaTarget: secretTarget } as object } })

    const seenBy = async (id: string) => {
      setSessionPlayer(id)
      const all = await Promise.all([getMine, getState, getMe].map((get) => get(jsonRequest(url, undefined, 'GET'), params)))
      return (await Promise.all(all.map((r) => r.json()))) as [{ secret: unknown; guess: number | null }, Record<string, unknown>, unknown]
    }
    const before = JSON.stringify(await seenBy(spy))
    for (const secret of [pair.id, 'medidaTarget', '"target"']) expect(before).not.toContain(secret)
    expect(((await seenBy(spy))[1].medida as MedidaState).ruler).toEqual({ left: pair.left, right: pair.right, clue: null })
    expect((await seenBy(medida.medidorId))[0].secret).toEqual({ left: pair.left, right: pair.right, target: secretTarget, canSwap: true })

    setSessionPlayer(medida.medidorId)
    expect((await postMove(jsonRequest(url, { move: 'clue', moment: medida.moment, text: 'Exemplo' }), params)).status).toBe(200)
    setSessionPlayer(other)
    expect((await postMove(jsonRequest(url, { move: 'place', moment: medida.moment, value: 12.5 }), params)).status).toBe(400)
    const placed = await postMove(jsonRequest(url, { move: 'place', moment: medida.moment, value: 12 }), params)
    expect(await placed.json()).toEqual({ phaseChanged: null })
    const [mine, state] = await seenBy(spy)
    expect(mine).toEqual({ secret: null, guess: null })
    expect((state.medida as MedidaState).confirmedIds).toEqual([other])
    // Sem os ids das pessoas, que podem ter qualquer número.
    const open = ids.reduce((text, id) => text.replaceAll(id, ''), JSON.stringify(state.medida))
    expect(open).not.toMatch(/target|guess|73|12/)

    for (const [, payload] of publish.mock.calls) expect(Object.keys(payload).sort()).toEqual(['gameId', 'phase'])

    // "Avançar fase" genérico não mexe nas fases do modo.
    setSessionPlayer(ids[0])
    expect((await nextPhase(jsonRequest(url, {}), params)).status).toBe(400)
  })

  it('Medidor sai antes do exemplo: passa a vez; abaixo de 3, encerra', async () => {
    const { gameId, ids } = await start()
    const first = (await view(gameId)).medida.medidorId
    await handlePlayerLeftGame(gameId, first, { removePlayer: true })
    const after = await view(gameId)
    expect(after.phase).toBe('medidaClue')
    expect(after.medida.skipped).toBe('saiu')
    await handlePlayerLeftGame(gameId, ids.find((id) => id !== first && id !== after.medida.medidorId)!, { removePlayer: true })
    expect((await view(gameId)).phase).toBe('reveal')
  })
})
