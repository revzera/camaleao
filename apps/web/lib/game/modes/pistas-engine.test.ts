// Caminho completo do Pistas: engine, Postgres e rotas. As regras, caso a
// caso, estão em pistas.test.ts (em memória).
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: vi.fn(() => ({ publish })) }))

import { prisma } from '@/lib/db/prisma'
import { startGame, playPistas, getMyPistas, getPublicGameState, resolveExpiredTimers, handlePlayerLeftGame } from '../engine'
import { pistasCards } from '../content/library/pistas'
import type { PistasState } from './pistas'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { jsonRequest, setSessionPlayer } from '../testing/route-helpers'
import { GET as getMine, POST as postMove } from '@/app/api/games/[id]/pistas/route'
import { GET as getState } from '@/app/api/games/[id]/route'
import { GET as getMe } from '@/app/api/games/[id]/me/route'
import { GET as getOthers } from '@/app/api/games/[id]/others/route'
import { GET as getMyVote } from '@/app/api/games/[id]/my-vote/route'
import { POST as nextPhase } from '@/app/api/games/[id]/next-phase/route'

const view = async (gameId: string) => {
  const state = await getPublicGameState(gameId)
  return { phase: state!.phase as string, pistas: (state as unknown as { pistas: PistasState }).pistas }
}
const snapOf = async (gameId: string) =>
  (await prisma.game.findUnique({ where: { id: gameId } }))!.configSnap as Record<string, unknown>

describe('pistas no engine', { timeout: 90_000 }, () => {
  let roomId: string | null = null
  afterEach(async () => {
    publish.mockClear()
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  async function start(config: Record<string, unknown>) {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const ids = players.map((p) => p.id)
    const game = await startGame(room.code, ids[0], { modeId: 'pistas', contentSource: 'library', ...config })
    return { gameId: game.id, ids }
  }

  it('dois acertos no mesmo instante: só um pontua, e a jogada repetida não vale de novo', async () => {
    const { gameId, ids } = await start({ pistasGuess: 'livre', pistasJudge: 'app' })
    const { pisCardId } = await snapOf(gameId)
    const card = pistasCards.find((c) => c.id === pisCardId)!
    let { pistas } = await view(gameId)
    await playPistas(gameId, pistas.pickerId, { move: 'pick', moment: pistas.moment, spot: 0 })
    pistas = (await view(gameId)).pistas
    const guess = { move: 'guess', moment: pistas.moment, text: card.answer, nth: 0 }
    const tries = await Promise.allSettled([...ids, ids[0]].map((id) => playPistas(gameId, id, guess)))
    expect(tries.filter((t) => t.status === 'fulfilled').length).toBeGreaterThanOrEqual(1)
    const after = await view(gameId)
    expect(after.phase).toBe('clueBoard')
    expect(Object.values(after.pistas.scores).sort((a, b) => b - a)).toEqual([9, 0, 0])

    // Dois toques em "Próxima carta": abre uma só.
    const next = { move: 'next', moment: after.pistas.moment }
    await Promise.allSettled([playPistas(gameId, ids[0], next), playPistas(gameId, ids[0], next)])
    const second = await view(gameId)
    expect(second.phase).toBe('cluePicking')
    expect(second.pistas.cardNumber).toBe(2)
  })

  it('mediador: o acerto marcado fecha sozinho no próximo poll, e a saída encerra abaixo do mínimo', async () => {
    const { gameId, ids } = await start({ pistasGuess: 'vez', pistasJudge: 'mediador' })
    let { pistas } = await view(gameId)
    const mediator = pistas.mediatorId!
    await playPistas(gameId, pistas.pickerId, { move: 'pick', moment: pistas.moment, spot: 4 })
    pistas = (await view(gameId)).pistas
    await playPistas(gameId, mediator, { move: 'mark', moment: pistas.moment, targetId: pistas.pickerId })
    expect((await view(gameId)).phase).toBe('clueMarked')
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...(await snapOf(gameId)), turnExpiresAt: Date.now() - 1 } as object } })
    await resolveExpiredTimers(gameId)
    const after = await view(gameId)
    expect(after.phase).toBe('clueBoard')
    expect(after.pistas.scores[pistas.pickerId]).toBe(9)
    expect(after.pistas.scores[mediator]).toBe(1)

    await handlePlayerLeftGame(gameId, ids.find((id) => id !== mediator && id !== pistas.pickerId)!, { removePlayer: true })
    expect((await view(gameId)).phase).toBe('reveal')
  })

  it('nenhuma rota nem evento entrega resposta, pista fechada, pista secreta ou mão dos outros', async () => {
    const { gameId, ids } = await start({ pistasGuess: 'livre', pistasJudge: 'mediador' })
    const params = { params: Promise.resolve({ id: gameId }) }
    const url = `http://x/api/games/${gameId}/pistas`
    const snap = await snapOf(gameId)
    const card = pistasCards.find((c) => c.id === snap.pisCardId)!
    let { pistas } = await view(gameId)
    const mediator = pistas.mediatorId!
    const [spy, other] = ids.filter((id) => id !== mediator)

    // Mão conhecida pra quem espia; a dos outros tem uma carta que ninguém mais tem.
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...snap, pisHands: { [spy]: ['secreta', 'extra'], [other]: ['dobro', 'dobro'] } } as object } })
    setSessionPlayer(pistas.pickerId)
    expect((await postMove(jsonRequest(url, { move: 'pick', moment: pistas.moment, spot: 2 }), params)).status).toBe(200)
    pistas = (await view(gameId)).pistas
    setSessionPlayer(spy)
    expect((await postMove(jsonRequest(url, { move: 'power', moment: pistas.moment, power: 'secreta' }), params)).status).toBe(200)

    const mine = await getMyPistas(gameId, spy)
    expect(mine.peeked).toHaveLength(1)
    expect(mine.answer).toBeNull()
    const secretClue = mine.peeked[0].text
    const openText = pistas.clues[0].text
    const closed = card.clues.map((c) => c.text).filter((t) => t !== openText)

    const responses = async (id: string) => {
      setSessionPlayer(id)
      const all = await Promise.all([getState, getMe, getOthers, getMyVote, getMine].map((get) =>
        get(jsonRequest(url, undefined, 'GET') as never, params as never)))
      return Promise.all(all.map((r) => r.text()))
    }
    for (const id of [spy, other]) {
      const body = (await responses(id)).join('\n')
      expect(body).not.toContain(card.answer)
      expect(body).not.toContain(card.id)
      for (const text of closed) if (!(id === spy && text === secretClue)) expect(body).not.toContain(text)
    }
    const asSpy = (await responses(spy)).join('\n')
    expect(asSpy).not.toContain('"dobro"')

    setSessionPlayer(mediator)
    expect((await (await getMine(jsonRequest(url, undefined, 'GET'), params)).json()).answer).toBe(card.answer)
    setSessionPlayer(null as never)
    expect((await getMine(jsonRequest(url, undefined, 'GET'), params)).status).toBe(401)

    // O canal da sala é público: só o aviso de que algo mudou.
    expect(publish.mock.calls.length).toBeGreaterThan(0)
    for (const [event, data] of publish.mock.calls) {
      expect(event).toBe('phase:changed')
      expect(Object.keys(data).sort()).toEqual(['gameId', 'phase'])
    }

    // "Avançar fase" genérico não pode encerrar a carta, e jogada torta é recusada.
    setSessionPlayer(ids[0])
    expect((await nextPhase(jsonRequest(url, {}), params)).status).toBe(400)
    expect((await postMove(jsonRequest(url, { move: 'pick', moment: 'x', spot: 99 }), params)).status).toBe(400)
  })
})
