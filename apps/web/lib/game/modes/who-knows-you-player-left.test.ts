import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import {
  startGame,
  advancePhase,
  submitTeamAnswer,
  switchTeam,
  renameTeam,
  skipPendingAnswers,
  handlePlayerLeftGame,
  getPublicGameState,
} from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

function answerFor(question: { type: string }, teamIds: string[]): string {
  return question.type === 'player' ? teamIds[0] : 'resposta de teste'
}

describe('who-knows-you — guardas de fase', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('switchTeam só funciona na fase teamAssign', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id) // teamAssign -> teamAnswering

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    await expect(switchTeam(game.id, players[0].id, teamIds[0])).rejects.toThrow(/antes da partida come/)
  })

  it('renameTeam funciona em qualquer fase ativa, mas não depois do reveal', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const myTeamId = teamIds.find((t) => state!.teams![t].some((m) => m.playerId === players[0].id))!

    // Funciona ainda em teamAssign.
    await renameTeam(game.id, players[0].id, myTeamId, 'Nome 1')

    await advancePhase(game.id, players[0].id) // -> teamAnswering
    // Ainda funciona depois de começar a jogar de verdade.
    await renameTeam(game.id, players[0].id, myTeamId, 'Nome 2')

    await prisma.game.update({ where: { id: game.id }, data: { phase: 'reveal' } })
    await expect(renameTeam(game.id, players[0].id, myTeamId, 'Nome 3')).rejects.toThrow(/já terminou/)
  })

  it('só quem é do time pode renomeá-lo', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const notMyTeamId = teamIds.find((t) => !state!.teams![t].some((m) => m.playerId === players[0].id))!

    await expect(renameTeam(game.id, players[0].id, notMyTeamId, 'Roubado')).rejects.toThrow(/não é desse time/)
  })
})

describe('who-knows-you — skipPendingAnswers', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('host força o fechamento da rodada preenchendo quem falta com resposta em branco', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id)

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const question = state!.currentQuestion!
    // Só o primeiro jogador do time A responde; ninguém mais.
    const teamA = state!.teams![teamIds[0]]
    const teamAIds = teamA.map((m) => m.playerId)
    await submitTeamAnswer(game.id, teamA[0].playerId, answerFor(question, teamAIds))

    await skipPendingAnswers(game.id, players[0].id)

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('roundReveal')
  })

  it('só o host pode pular respostas pendentes', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id)

    await expect(skipPendingAnswers(game.id, players[1].id)).rejects.toThrow(/Apenas o host/)
  })
})

describe('who-knows-you — jogador sai durante teamAnswering', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('se o jogador que saiu era o único faltando responder, fecha a rodada sozinho', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 1 })
    await advancePhase(game.id, players[0].id)

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const question = state!.currentQuestion!

    // Time B inteiro responde.
    const teamB = state!.teams![teamIds[1]]
    const teamBIds = teamB.map((m) => m.playerId)
    for (const m of teamB) {
      await submitTeamAnswer(game.id, m.playerId, answerFor(question, teamBIds))
    }

    // Time A: um responde, o outro sai da sala sem responder.
    const teamA = state!.teams![teamIds[0]]
    const teamAIds = teamA.map((m) => m.playerId)
    await submitTeamAnswer(game.id, teamA[0].playerId, answerFor(question, teamAIds))
    await handlePlayerLeftGame(game.id, teamA[1].playerId)

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('roundReveal')
  })
})
