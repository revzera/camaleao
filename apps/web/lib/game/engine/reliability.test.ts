// Garantias da "partida confiável": envios simultâneos, saídas e toques
// repetidos. Cada caso aqui já falhou de verdade antes da trava por partida.
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { GET as othersGET } from '@/app/api/games/[id]/others/route'
import { GET as stateGET } from '@/app/api/games/[id]/who-am-i-state/route'
import { GET as noteGET } from '@/app/api/games/[id]/note/route'
import { setSessionPlayer, jsonRequest } from '../testing/route-helpers'
import { createTestRoom, cleanupTestRoom, seedWhoAmIToDiscussion } from '../testing/db-helpers'
import { getRoomPublicState } from '../rooms'
import {
  startGame, advancePhase, submitClue, skipTurn, submitGuess, submitBet, submitTeamAnswer, submitAnswer,
  submitChallenge, submitVote, submitCharacterGuess, submitImpostorGuess, skipPendingAnswers, renameTeam,
  handlePlayerLeftGame, getPublicGameState, resolveExpiredTimers, type GameConfig,
} from './index'

const NICKS = ['Ana', 'Bia', 'Caio', 'Dudu', 'Eva', 'Fred', 'Gil', 'Hugo']
const rooms: string[] = []
afterEach(async () => {
  await Promise.all(rooms.splice(0).map(cleanupTestRoom))
})

async function begin(n: number, config: Partial<GameConfig> & { modeId: string }) {
  const { room, players } = await createTestRoom(NICKS.slice(0, n))
  rooms.push(room.id)
  const game = await startGame(room.code, players[0].id, { contentSource: 'library', ...config } as GameConfig)
  return { room, players, host: players[0].id, gameId: game.id }
}
const snapOf = async (id: string) =>
  (await prisma.game.findUnique({ where: { id } }))!.configSnap as Record<string, unknown>
const state = async (id: string) => (await getPublicGameState(id))!
const accepted = (r: PromiseSettledResult<unknown>[]) => r.filter((x) => x.status === 'fulfilled').length
const impostorOf = async (gameId: string) =>
  (await prisma.assignment.findFirst({ where: { gameId, role: 'impostor' } }))!.playerId

describe('envios simultâneos não se apagam', () => {
  it('quem-sabe-mais: 7 de 8 palpites ao mesmo tempo, 7 salvos', async () => {
    const { players, gameId } = await begin(8, { modeId: 'quem-sabe-mais', answerTimeSec: 0 })
    await Promise.all(players.slice(0, 7).map((p, i) => submitGuess(gameId, p.id, i + 1)))
    expect((await state(gameId)).qsmAnsweredPlayerIds).toHaveLength(7)
  })

  it('quem-sabe-mais: todos palpitam e todos apostam juntos, a rodada fecha', async () => {
    const { players, gameId } = await begin(6, { modeId: 'quem-sabe-mais', rounds: 1, answerTimeSec: 0 })
    await Promise.all(players.map((p, i) => submitGuess(gameId, p.id, i + 1)))
    expect((await state(gameId)).phase).toBe('betting')
    await Promise.all(players.map((p) => submitBet(gameId, p.id, players[0].id, 0)))
    const s = await state(gameId)
    expect(s.phase).toBe('roundReveal')
    expect(s.qsmCurrentRoundResult?.playerResults).toHaveLength(6)
  })

  it('who-knows-you: respostas, renomear e pular juntos nunca deixam a revelação vazia', async () => {
    for (let i = 0; i < 8; i++) {
      const { players, host, gameId } = await begin(6, { modeId: 'who-knows-you', teamsCount: 2, rounds: 1 })
      await advancePhase(gameId, host)
      const teams = (await snapOf(gameId)).teamMembers as Record<string, string[]>
      const q = (await state(gameId)).currentQuestion!
      const answer = (id: string) => (q.type === 'player' ? Object.values(teams).find((t) => t.includes(id))![0] : 'pizza')
      const [teamId, members] = Object.entries(teams)[0]
      await Promise.allSettled([
        ...players.map((p) => submitTeamAnswer(gameId, p.id, answer(p.id))),
        renameTeam(gameId, members[0], teamId, 'Os Tais'),
        skipPendingAnswers(gameId, host),
      ])
      const s = await state(gameId)
      expect(s.phase).toBe('roundReveal')
      expect(s.currentRoundResult?.teamResults).toHaveLength(2)
    }
  })

  it('top10: só um "duvido" e só uma resposta valem', async () => {
    const { gameId } = await begin(4, { modeId: 'top10-duvido', livesPerPlayer: 3 })
    const order = (await snapOf(gameId)).answerTurnOrder as string[]
    expect(accepted(await Promise.allSettled([submitAnswer(gameId, order[0], 'xyz'), submitAnswer(gameId, order[0], 'abc')]))).toBe(1)
    expect(accepted(await Promise.allSettled([submitChallenge(gameId, order[2]), submitChallenge(gameId, order[3])]))).toBe(1)
    const lives = Object.values((await state(gameId)).livesByPlayer!)
    expect(lives.reduce((a, b) => a + b, 0)).toBe(4 * 3 - 1)
  })

  it('dois inícios simultâneos criam uma partida só', async () => {
    const { room, players } = await createTestRoom(NICKS.slice(0, 4))
    rooms.push(room.id)
    const cfg = { modeId: 'word-hint', contentSource: 'library' } as GameConfig
    const r = await Promise.allSettled([startGame(room.code, players[0].id, cfg), startGame(room.code, players[0].id, cfg)])
    expect(accepted(r)).toBe(1)
    expect(await prisma.game.count({ where: { roomId: room.id, endedAt: null } })).toBe(1)
  })
})

describe('toque repetido não pula etapa', () => {
  it('avançar duas vezes a partir da discussão para na votação', async () => {
    const { host, gameId } = await begin(4, { modeId: 'word-hint', rounds: 1 })
    await advancePhase(gameId, host, 'clueGiving')
    await advancePhase(gameId, host, 'discussion')
    expect(await advancePhase(gameId, host, 'discussion')).toBe('voting')
    expect((await state(gameId)).phase).toBe('voting')
  })

  it('pular e o relógio juntos consomem um turno só', async () => {
    const { host, gameId } = await begin(4, { modeId: 'word-hint', rounds: 1, answerTimeSec: 30 })
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...(await snapOf(gameId)), turnExpiresAt: 1 } as object } })
    await Promise.all([resolveExpiredTimers(gameId), resolveExpiredTimers(gameId), skipTurn(gameId, host, 0)])
    expect(await prisma.clue.count({ where: { gameId } })).toBe(1)
  })
})

describe('sair não trava a partida', () => {
  it('quem falou e saiu não segura a vez, e a contagem de rodadas segue certa', async () => {
    const { gameId } = await begin(5, { modeId: 'word-hint', rounds: 2 })
    const imp = await impostorOf(gameId)
    const spoken: string[] = []
    let gone: string | null = null
    for (let i = 0; i < 20; i++) {
      const s = await state(gameId)
      if (s.phase !== 'clueGiving') break
      expect(s.currentTurnPlayerId).not.toBe(gone)
      await submitClue(gameId, s.currentTurnPlayerId!, 'oi')
      spoken.push(s.currentTurnPlayerId!)
      if (!gone && s.currentTurnPlayerId !== imp) {
        gone = s.currentTurnPlayerId!
        await handlePlayerLeftGame(gameId, gone, { removePlayer: true })
      }
    }
    const s = await state(gameId)
    expect(s.phase).toBe('discussion')
    // Quem ficou falou exatamente duas vezes; quem saiu, uma.
    for (const p of s.players) expect(spoken.filter((id) => id === p.id)).toHaveLength(2)
    expect(spoken.filter((id) => id === gone)).toHaveLength(1)
  })

  it.each(['clueGiving', 'discussion', 'voting'])('impostor sai em %s: partida anulada, ninguém vence', async (phase) => {
    const { room, players, gameId } = await begin(5, { modeId: 'word-hint', rounds: 1 })
    const imp = await impostorOf(gameId)
    const host = players.find((p) => p.id !== imp)!.id
    await prisma.room.update({ where: { id: room.id }, data: { hostPlayerId: host } })
    while ((await state(gameId)).phase !== phase) await advancePhase(gameId, host)
    await handlePlayerLeftGame(gameId, imp, { removePlayer: true })
    const s = await state(gameId)
    expect(s.phase).toBe('reveal')
    expect(s.result?.winner).toBe('none')
  })

  it('quem-sabe-mais: a rodada fecha sem quem saiu, no palpite e na aposta', async () => {
    const { players, gameId } = await begin(4, { modeId: 'quem-sabe-mais', rounds: 1, answerTimeSec: 0 })
    await Promise.all(players.slice(0, 3).map((p, i) => submitGuess(gameId, p.id, i + 1)))
    await handlePlayerLeftGame(gameId, players[3].id, { removePlayer: true })
    expect((await state(gameId)).phase).toBe('betting')
    await Promise.all(players.slice(0, 2).map((p) => submitBet(gameId, p.id, players[0].id, 0)))
    await handlePlayerLeftGame(gameId, players[2].id, { removePlayer: true })
    expect((await state(gameId)).phase).toBe('roundReveal')
  })

  it('top10: dá pra continuar depois que sai quem acabou de responder', async () => {
    const { gameId } = await begin(4, { modeId: 'top10-duvido', livesPerPlayer: 2 })
    const order = (await snapOf(gameId)).answerTurnOrder as string[]
    await submitAnswer(gameId, order[0], 'xyz')
    await handlePlayerLeftGame(gameId, order[0], { removePlayer: true })
    expect((await state(gameId)).pendingAnswer).toBeNull()
    await submitAnswer(gameId, order[1], 'abc')
    await submitChallenge(gameId, order[2])
    expect((await state(gameId)).livesByPlayer![order[1]]).toBe(1)
  })
})

describe('última chance', () => {
  async function toVoting(n: number) {
    const g = await begin(n, { modeId: 'word-hint', rounds: 1, winRule: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS' })
    await advancePhase(g.gameId, g.host)
    await advancePhase(g.gameId, g.host)
    return { ...g, imp: await impostorOf(g.gameId) }
  }

  it('civil eliminado vai direto ao resultado, sem palpite', async () => {
    const { players, host, gameId, imp } = await toVoting(4)
    const civ = players.find((p) => p.id !== imp)!.id
    for (const p of players) if (p.id !== civ) await submitVote(gameId, p.id, civ)
    expect(await advancePhase(gameId, host)).toBe('reveal')
    expect((await state(gameId)).result?.winner).toBe('impostor')
  })

  it('impostor pego que some: o prazo encerra a partida', async () => {
    const { players, host, gameId, imp } = await toVoting(4)
    for (const p of players) if (p.id !== imp) await submitVote(gameId, p.id, imp)
    expect(await advancePhase(gameId, host)).toBe('impostorGuess')
    const civ = players.find((p) => p.id !== imp)!.id
    await expect(submitImpostorGuess(gameId, civ, 'x')).rejects.toThrow()
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: { ...(await snapOf(gameId)), guessExpiresAt: 1 } as object } })
    expect((await state(gameId)).result?.winner).toBe('civilian')
  })
})

describe('segredo não sai pela API', () => {
  it('GET da sala não devolve a palavra nem os ids sorteados, nem pro host', async () => {
    const a = await begin(4, { modeId: 'word-hint', contentSource: 'hostCustom', customWord: 'PALAVRA-X', customHint: 'DICA-X' })
    const b = await begin(4, { modeId: 'word-hint' })
    for (const { room, host } of [a, b]) {
      for (const viewer of [null, host]) {
        const json = JSON.stringify((await getRoomPublicState(room.code, viewer))!.config)
        expect(json).not.toMatch(/PALAVRA-X|DICA-X|Used/)
      }
    }
  })

  it('who-am-i: quem não está na partida recebe 403', async () => {
    const { gameId } = await begin(3, { modeId: 'who-am-i' })
    const outsider = await createTestRoom(['Zeca'])
    rooms.push(outsider.room.id)
    setSessionPlayer(outsider.players[0].id)
    for (const get of [othersGET, stateGET, noteGET]) {
      const res = await get(jsonRequest('http://localhost/x', undefined, 'GET'), { params: Promise.resolve({ id: gameId }) })
      expect(res.status).toBe(403)
    }
  })

  it('who-knows-you: perguntas futuras não aparecem no estado', async () => {
    const { gameId } = await begin(4, { modeId: 'who-knows-you', rounds: 5 })
    expect((await state(gameId)).clueRoundQuestions).toBeNull()
  })
})

it('who-am-i: o último a acertar aparece como acerto', async () => {
  const { players, gameId } = await begin(3, { modeId: 'who-am-i' })
  const names = await seedWhoAmIToDiscussion(gameId)
  for (const p of players) await submitCharacterGuess(gameId, p.id, names[p.id])
  const result = (await state(gameId)).result as unknown as { characters: { solved: boolean }[] }
  expect(result.characters.map((c) => c.solved)).toEqual([true, true, true])
})
