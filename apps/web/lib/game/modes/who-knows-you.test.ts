import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import {
  startGame,
  advancePhase,
  submitTeamAnswer,
  skipPendingAnswers,
  switchTeam,
  renameTeam,
  getPublicGameState,
} from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

async function startTeamAnswering(roomCode: string, hostId: string, teamsCount = 2) {
  const game = await startGame(roomCode, hostId, {
    modeId: 'who-knows-you',
    contentSource: 'library',
    teamsCount,
    rounds: 3,
  })
  expect(game.phase).toBe('teamAssign')
  const nextPhase = await advancePhase(game.id, hostId)
  expect(nextPhase).toBe('teamAnswering')
  return game
}

function answerValueFor(question: { type: string }, teammates: string[], fallbackId: string): string {
  return question.type === 'player' ? (teammates[0] ?? fallbackId) : 'resposta de teste'
}

describe('who-knows-you — montagem de times', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('qualquer jogador pode trocar de time antes da partida começar', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'who-knows-you',
      contentSource: 'library',
      teamsCount: 2,
      rounds: 3,
    })

    const state = await getPublicGameState(game.id)
    const teams = state!.teams!
    const teamIds = Object.keys(teams)
    const myTeamId = teamIds.find((t) => teams[t].some((m) => m.playerId === players[1].id))!
    const otherTeamId = teamIds.find((t) => t !== myTeamId)!

    await switchTeam(game.id, players[1].id, otherTeamId)

    const state2 = await getPublicGameState(game.id)
    const nowInOtherTeam = state2!.teams![otherTeamId].some((m) => m.playerId === players[1].id)
    expect(nowInOtherTeam).toBe(true)
  })

  it('qualquer jogador do time pode renomear a própria equipe', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'who-knows-you',
      contentSource: 'library',
      teamsCount: 2,
      rounds: 3,
    })

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const myTeamId = teamIds.find((t) => state!.teams![t].some((m) => m.playerId === players[0].id))!

    await renameTeam(game.id, players[0].id, myTeamId, 'Os Invencíveis')

    const state2 = await getPublicGameState(game.id)
    expect(state2!.teamNames?.[myTeamId]).toBe('Os Invencíveis')
  })
})

describe('who-knows-you — pontuação de respostas', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  // Bug real de playtest: 1 jogador respondia, os outros do time deixavam
  // em branco (AFK, host pulava), e o time pontuava como se as respostas
  // em branco tivessem "combinado" entre si.
  it('respostas em branco (AFK) nunca contam como combinando entre si', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu', 'Ellen', 'Rafa'])
    roomId = room.id

    // 6 jogadores, 2 times -> 3 e 3 (distribuição parelha, ver setup()).
    const game = await startTeamAnswering(room.code, players[0].id, 2)

    const state = await getPublicGameState(game.id)
    const teamIds = Object.keys(state!.teams!)
    const teamA = state!.teams![teamIds[0]]
    const question = state!.currentQuestion!

    // Só o primeiro membro do time A responde de verdade; os outros dois
    // ficam pendentes e o host pula (vira resposta em branco pra cada um).
    const [answerer, ...restOfTeamA] = teamA
    const teammateIds = teamA.map((m) => m.playerId)
    await submitTeamAnswer(game.id, answerer.playerId, answerValueFor(question, teammateIds, answerer.playerId))

    // Time B: todos respondem igual, pra servir de controle positivo (deve
    // pontuar de verdade, confirmando que o teste não está mascarando um
    // "nada pontua nunca"). Se a pergunta for do tipo "colega", todos
    // apontam a mesma pessoa; senão, todos escrevem o mesmo texto.
    const teamB = state!.teams![teamIds[1]]
    const teamBIds = teamB.map((m) => m.playerId)
    const teamBAnswer = question.type === 'player' ? teamBIds[0] : 'praia'
    for (const m of teamB) {
      await submitTeamAnswer(game.id, m.playerId, teamBAnswer)
    }

    // Força o fechamento da rodada do time A (os dois que faltam ficam em branco).
    if (restOfTeamA.length > 0) {
      await skipPendingAnswers(game.id, players[0].id)
    }

    const finalState = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = finalState!.configSnap as Record<string, unknown>
    const roundResult = snap.currentRoundResult as {
      teamResults: { teamId: string; matchCount: number | null; pointsAwarded: number | null }[]
    } | null

    // A rodada pode já ter fechado e ido pra roundReveal (revealStep 0,
    // ainda oculto) — os números só ficam visíveis depois do advanceReveal,
    // mas já foram calculados e gravados em currentRoundResult.
    expect(roundResult).not.toBeNull()
    const teamAResult = roundResult!.teamResults.find((t) => t.teamId === teamIds[0])!
    const teamBResult = roundResult!.teamResults.find((t) => t.teamId === teamIds[1])!

    // Time A: só 1 resposta real (as outras duas são branco, não contam
    // como match entre si) -> não bate o critério mínimo de 2 -> 0 pontos.
    expect(teamAResult.pointsAwarded).toBe(0)
    // Time B: todo mundo respondeu igual de verdade -> pontua.
    expect(teamBResult.pointsAwarded).toBeGreaterThan(0)
  })
})
