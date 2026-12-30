import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { modeOptions } from '@/lib/game/mode-options'
import { POST } from './route'

function call(code: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/start`, body)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/start', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('host inicia a partida com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { modeId: 'who-am-i', contentSource: 'library' })
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.gameId).toBeTruthy()

    const updatedRoom = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updatedRoom?.status).toBe('IN_GAME')
  })

  it('toda opção dos modos chega na partida', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[0].id)
    const chosen: Record<keyof typeof modeOptions, unknown> = {
      teamsCount: 2, playersPerTeam: 2, scoringMode: 'mamao', contentRating: 'family', answerTimeSec: 60, qsmScoringMode: 'coins',
      oncaReaderId: null, oncaAdult: true, oncaGoal: 4, pistasGuess: 'livre', pistasJudge: 'app', pistasPowers: false, pistasGoal: 30,
      medidaStyle: 'opostos', medidaLength: 'uma', rankStyle: 'escritas', rankLength: 'duas',
      stopThemes: ['Nome', 'Comida', 'Lugar', 'Coisa azul'], stopRounds: 8, stopTimeSec: 120,
      leilaoStyle: 'direto', leilaoPack: 'brasil', leilaoClueSec: 45,
    }
    const res = await call(room.code, { modeId: 'who-am-i', contentSource: 'library', ...chosen })
    const game = await prisma.game.findUnique({ where: { id: (await res.json()).gameId } })
    expect(game!.configSnap).toMatchObject(chosen)
  })

  it('sem sessão: 401', async () => {
    const { room } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code, { modeId: 'who-am-i', contentSource: 'library' })
    expect(res.status).toBe(401)
  })

  it('não-host não pode iniciar: 400 (erro do engine repassado)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const res = await call(room.code, { modeId: 'who-am-i', contentSource: 'library' })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toMatch(/Apenas o host/)
  })

  it('modeId ausente: 400 (validação Zod)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { contentSource: 'library' })
    expect(res.status).toBe(400)
  })

  it('winRule fora do enum aceito: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { modeId: 'word-hint', contentSource: 'library', winRule: 'REGRA_FALSA' })
    expect(res.status).toBe(400)
  })
})
