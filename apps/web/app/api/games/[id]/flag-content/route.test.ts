import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/flag-content`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

describe('POST /api/games/[id]/flag-content', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('jogador da partida marca conteúdo com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { payload: { word: 'algo estranho' } })
    expect(res.status).toBe(200)

    const flagged = await prisma.flaggedContent.findMany({ where: { gameId: game.id } })
    expect(flagged).toHaveLength(1)
    expect(flagged[0].playerId).toBe(players[0].id)
  })

  it('a marcação guarda qual lista estava na mesa', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', listId: 'consoles-mais-vendidos', livesPerPlayer: 1 })
    setSessionPlayer(players[0].id)

    expect((await call(game.id, { payload: { phase: 'answering' } })).status).toBe(200)
    const [flag] = await prisma.flaggedContent.findMany({ where: { gameId: game.id } })
    expect(flag.payload).toMatchObject({ phase: 'answering', game: { top10ListId: 'consoles-mais-vendidos' } })
  })

  it('quem não participa da partida não pode marcar: 403', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })

    const outsider = await createTestRoom(['Intruso'])
    try {
      setSessionPlayer(outsider.players[0].id)
      const res = await call(game.id, { payload: {} })
      expect(res.status).toBe(403)
    } finally {
      await cleanupTestRoom(outsider.room.id)
    }
  })

  it('payload inválido (não é objeto): 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { payload: 'não é objeto' })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(null)

    const res = await call(game.id, { payload: {} })
    expect(res.status).toBe(401)
  })
})
