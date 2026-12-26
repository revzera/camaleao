// Caminho completo do modo: engine, Postgres e rota. As regras, caso a caso,
// estão em conversa-fiada.test.ts (em memória).
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: vi.fn(() => ({ publish })) }))

import { prisma } from '@/lib/db/prisma'
import { startGame, playFiada, getMyFiada, getPublicGameState, resolveExpiredTimers, handlePlayerLeftGame } from '../engine'
import type { FiadaState } from './conversa-fiada'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { jsonRequest, setSessionPlayer } from '../testing/route-helpers'
import { GET as getMine, POST as postMove } from '@/app/api/games/[id]/fiada/route'

const TEXTS = ['Dança de roda do interior', 'Peixe miúdo de lagoa', 'Banco baixo sem encosto']
const stateOf = async (gameId: string) => {
  const state = await getPublicGameState(gameId)
  return { phase: state!.phase, fiada: (state as unknown as { fiada: FiadaState }).fiada }
}

describe('conversa-fiada no engine', { timeout: 90_000 }, () => {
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
    const game = await startGame(room.code, ids[0], { modeId: 'conversa-fiada', contentSource: 'library', rounds: 3, answerTimeSec: 60, ...config })
    return { gameId: game.id, ids }
  }
  const write = (gameId: string, id: string, text: string, moment = '0:answering') => playFiada(gameId, id, { move: 'write', moment, text })
  const truthOf = async (gameId: string) => {
    const game = await prisma.game.findUnique({ where: { id: gameId } })
    const { fiadaOptions } = game!.configSnap as unknown as { fiadaOptions: { truth: boolean }[] }
    return fiadaOptions.findIndex((o) => o.truth) + 1
  }

  it('todos escrevem e votam ao mesmo tempo: nada se perde, e a palavra seguinte é outra', async () => {
    const { gameId, ids } = await start()
    await Promise.all(ids.map((id, i) => write(gameId, id, TEXTS[i])))
    const voting = await stateOf(gameId)
    expect(voting.phase).toBe('cardVoting')
    expect(voting.fiada.options).toHaveLength(4)

    const option = await truthOf(gameId)
    const votes = await Promise.all(ids.map((id) => playFiada(gameId, id, { move: 'vote', moment: voting.fiada.moment, option })))
    expect(votes.filter((v) => v.phaseChanged === 'roundReveal')).toHaveLength(1)
    const reveal = await stateOf(gameId)
    expect(Object.values(reveal.fiada.scores)).toEqual([2, 2, 2])

    // Dois toques do host abrem uma palavra só.
    const next = { move: 'next', moment: reveal.fiada.moment }
    await Promise.all([playFiada(gameId, ids[0], next), playFiada(gameId, ids[0], next)])
    const second = await stateOf(gameId)
    expect(second).toMatchObject({ phase: 'answering', fiada: { roundNumber: 2, doneIds: [] } })
    expect(second.fiada.word).not.toBe(voting.fiada.word)
    const room = await prisma.room.findUnique({ where: { id: roomId! } })
    expect((room!.config as { fiadaUsedWordIds: string[] }).fiadaUsedWordIds).toHaveLength(2)
  })

  it('os prazos vencidos fecham a escrita e a votação sozinhos', async () => {
    const { gameId, ids } = await start()
    await write(gameId, ids[0], TEXTS[0])
    const expire = async () => {
      const game = await prisma.game.findUnique({ where: { id: gameId } })
      await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...(game!.configSnap as object), turnExpiresAt: Date.now() - 1 } } })
      await resolveExpiredTimers(gameId)
    }
    await expire()
    const voting = await stateOf(gameId)
    expect(voting.phase).toBe('cardVoting')
    // Quem escreveu só teria a verdadeira pra escolher: assiste.
    expect(voting.fiada.expectedIds).toEqual([ids[1], ids[2]])
    await expire()
    expect((await stateOf(gameId)).phase).toBe('roundReveal')
  })

  it('rota: cada um busca só o seu, e nenhum texto sai no canal público', async () => {
    const { gameId, ids } = await start()
    const params = { params: Promise.resolve({ id: gameId }) }
    const url = `http://x/api/games/${gameId}/fiada`
    setSessionPlayer(ids[0])
    expect((await postMove(jsonRequest(url, { move: 'write', moment: '0:answering', text: TEXTS[0] }), params)).status).toBe(200)
    expect((await postMove(jsonRequest(url, { move: 'write', moment: '0:answering', text: 'x'.repeat(301) }), params)).status).toBe(400)
    expect(await (await getMine(jsonRequest(url, undefined, 'GET'), params)).json()).toEqual({ text: TEXTS[0], mine: null, vote: null })
    setSessionPlayer(ids[1])
    expect((await (await getMine(jsonRequest(url, undefined, 'GET'), params)).json()).text).toBeNull()
    expect((await postMove(jsonRequest(url, { move: 'close', moment: '0:answering' }), params)).status).toBe(400)
    expect(publish.mock.calls).toEqual([['phase:changed', { gameId, phase: 'answering' }]])
    expect(JSON.stringify(await getPublicGameState(gameId))).not.toContain(TEXTS[0])

    await write(gameId, ids[1], TEXTS[1])
    await write(gameId, ids[2], TEXTS[2])
    const state = JSON.stringify(await getPublicGameState(gameId))
    expect(state).toContain(TEXTS[0])
    for (const secret of ['authorIds":["', 'truth', 'fiadaTexts', 'fiadaWord']) expect(state).not.toContain(secret)
    expect((await getMyFiada(gameId, ids[0])).mine).toBeGreaterThan(0)
  })

  it('saiu gente demais: a partida fecha', async () => {
    const { gameId, ids } = await start()
    await handlePlayerLeftGame(gameId, ids[2], { removePlayer: true })
    expect((await stateOf(gameId)).phase).toBe('reveal')
  })
})
