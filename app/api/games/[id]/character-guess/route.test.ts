import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame, submitCharacterVote, getWhoAmIState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/character-guess`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}

async function playThroughVoting(gameId: string, players: { id: string }[]) {
  let iterations = 0
  while (iterations < 20) {
    iterations++
    const g = await prisma.game.findUnique({ where: { id: gameId } })
    if (g?.phase !== 'characterAssign') return
    const snap = g.configSnap as Record<string, unknown>
    const targetId = (snap.assignQueue as string[])[0]
    const voters = players.filter((p) => p.id !== targetId)
    for (const voter of voters) {
      const state = (await getWhoAmIState(gameId, voter.id)) as { alreadyVoted?: boolean }
      if (state.alreadyVoted) continue
      await submitCharacterVote(gameId, voter.id, 0)
    }
  }
}

describe('POST /api/games/[id]/character-guess', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('acerta o próprio personagem', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    await playThroughVoting(game.id, players)

    const assignment = await prisma.assignment.findUnique({ where: { gameId_playerId: { gameId: game.id, playerId: players[0].id } } })
    const character = (assignment!.secret as { character: string }).character
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { guess: character })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.correct).toBe(true)
  })

  it('erra o palpite (ainda retorna 200, correct: false)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    await playThroughVoting(game.id, players)
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { guess: 'um chute completamente errado zzz' })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.correct).toBe(false)
  })

  it('fora da fase discussion: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(players[0].id)

    const res = await call(game.id, { guess: 'qualquer' })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(null)

    const res = await call(game.id, { guess: 'qualquer' })
    expect(res.status).toBe(401)
  })
})
