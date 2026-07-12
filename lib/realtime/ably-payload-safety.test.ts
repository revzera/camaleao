// Testa a invariante do CLAUDE.md §5: nenhum segredo (papel, palavra, dica,
// nome, personagem, resposta, voto) pode ir pro canal Ably público. Cada
// rota que chama getRoomChannel(...).publish(...) é exercitada de verdade
// (banco real, engine real) e o payload EXATAMENTE capturado é comparado
// contra uma whitelist de chaves — não só "não contém a palavra 'secret'",
// pra também pegar um rename acidental de campo proibido.
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn() }))

const publish = vi.fn().mockResolvedValue(undefined)
vi.mock('@/lib/realtime/server', () => ({
  getRoomChannel: vi.fn(() => ({ publish })),
  // transfer-host/route.ts chama isPresentInAbly antes de decidir se
  // transfere o host — sem isso mockado, a chamada vira `undefined(...)` e
  // lança uma exceção não tratada dentro da rota (não capturada por try/
  // catch, porque a função real nunca lança — ela mesma engole erro e
  // retorna null). `null` aqui simula "Ably indisponível", que cai pro
  // fallback do campo `connected` do Postgres (comportamento coberto à
  // parte em transfer-host/route.test.ts).
  isPresentInAbly: vi.fn().mockResolvedValue(null),
}))

import { prisma } from '@/lib/db/prisma'
import {
  startGame,
  advancePhase,
  submitVote,
  submitAnswer,
  submitTeamAnswer,
  submitCharacterVote,
  submitGuess,
  getPublicGameState,
  getWhoAmIState,
} from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '@/lib/game/testing/db-helpers'

import { POST as roomsCreate } from '@/app/api/rooms/route'
import { POST as roomsJoin } from '@/app/api/rooms/[code]/join/route'
import { POST as roomsPresence } from '@/app/api/rooms/[code]/presence/route'
import { POST as roomsKick } from '@/app/api/rooms/[code]/kick/route'
import { POST as roomsLeave } from '@/app/api/rooms/[code]/leave/route'
import { POST as roomsTransferHost } from '@/app/api/rooms/[code]/transfer-host/route'
import { POST as roomsLobbyConfig } from '@/app/api/rooms/[code]/lobby-config/route'
import { POST as roomsStart } from '@/app/api/rooms/[code]/start/route'
import { POST as roomsSessionMode } from '@/app/api/rooms/[code]/session-mode/route'

import { POST as gamesNextPhase } from '@/app/api/games/[id]/next-phase/route'
import { POST as gamesVote } from '@/app/api/games/[id]/vote/route'
import { POST as gamesClue } from '@/app/api/games/[id]/clue/route'
import { POST as gamesSkipTurn } from '@/app/api/games/[id]/skip-turn/route'
import { POST as gamesReset } from '@/app/api/games/[id]/reset/route'
import { POST as gamesAdvanceReveal } from '@/app/api/games/[id]/advance-reveal/route'
import { POST as gamesGuess } from '@/app/api/games/[id]/guess/route'
import { POST as gamesAnswer } from '@/app/api/games/[id]/answer/route'
import { POST as gamesChallenge } from '@/app/api/games/[id]/challenge/route'
import { POST as gamesTeamAnswer } from '@/app/api/games/[id]/team-answer/route'
import { POST as gamesSkipTeamAnswer } from '@/app/api/games/[id]/skip-team-answer/route'
import { POST as gamesSwitchTeam } from '@/app/api/games/[id]/switch-team/route'
import { POST as gamesRenameTeam } from '@/app/api/games/[id]/rename-team/route'
import { POST as gamesCharacterVote } from '@/app/api/games/[id]/character-vote/route'
import { POST as gamesCharacterWrite } from '@/app/api/games/[id]/character-write/route'
import { POST as gamesCharacterGuess } from '@/app/api/games/[id]/character-guess/route'
import { POST as gamesSubmitGuess } from '@/app/api/games/[id]/submit-guess/route'
import { POST as gamesSubmitBet } from '@/app/api/games/[id]/submit-bet/route'
import { POST as gamesSkipPendingGuesses } from '@/app/api/games/[id]/skip-pending-guesses/route'

function keysOf(payload: unknown): string[] {
  return Object.keys(payload as Record<string, unknown>).sort()
}

function lastPublishPayload(): Record<string, unknown> {
  const call = publish.mock.calls[publish.mock.calls.length - 1]
  return call[1] as Record<string, unknown>
}

function lastPublishEvent(): string {
  const call = publish.mock.calls[publish.mock.calls.length - 1]
  return call[0] as string
}

function roomsCall(url: string, body: unknown) {
  return roomsCreate(jsonRequest(url, body))
}

function codeCall(
  handler: (req: ReturnType<typeof jsonRequest>, ctx: { params: Promise<{ code: string }> }) => unknown,
  code: string,
  body: unknown,
  method?: string,
) {
  return handler(jsonRequest(`http://localhost/api/rooms/${code}`, body, method), { params: Promise.resolve({ code }) }) as ReturnType<typeof roomsCreate>
}

function gameCall(
  handler: (req: ReturnType<typeof jsonRequest>, ctx: { params: Promise<{ id: string }> }) => unknown,
  gameId: string,
  body: unknown,
) {
  return handler(jsonRequest(`http://localhost/api/games/${gameId}`, body), { params: Promise.resolve({ id: gameId }) }) as ReturnType<typeof roomsCreate>
}

describe('segurança de payloads publicados no canal Ably (CLAUDE.md §5)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
    publish.mockClear()
  })

  it('POST /api/rooms → player:joined { playerId, nick }', async () => {
    setSessionPlayer(null)
    const res = await roomsCall('http://localhost/api/rooms', { nick: 'Ana' })
    expect(res.status).toBe(201)
    const data = await res.json()
    roomId = (await prisma.room.findUnique({ where: { code: data.roomCode } }))!.id

    expect(lastPublishEvent()).toBe('player:joined')
    expect(keysOf(lastPublishPayload())).toEqual(['nick', 'playerId'])
  })

  it('POST /api/rooms/[code]/join → player:joined { playerId, nick }', async () => {
    const { room } = await createTestRoom(['Ana'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await codeCall(roomsJoin, room.code, { nick: 'Bia', color: '#E14B33' })
    expect(res.status).toBe(201)

    expect(lastPublishEvent()).toBe('player:joined')
    expect(keysOf(lastPublishPayload())).toEqual(['nick', 'playerId'])
  })

  it('POST /api/rooms/[code]/presence → { playerId } (connected e disconnected)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const resDisconnect = await codeCall(roomsPresence, room.code, { playerId: players[1].id, connected: false })
    expect(resDisconnect.status).toBe(200)
    expect(lastPublishEvent()).toBe('player:left')
    expect(keysOf(lastPublishPayload())).toEqual(['playerId'])

    const resReconnect = await codeCall(roomsPresence, room.code, { playerId: players[1].id, connected: true })
    expect(resReconnect.status).toBe(200)
    expect(lastPublishEvent()).toBe('player:joined')
    expect(keysOf(lastPublishPayload())).toEqual(['playerId'])
  })

  it('POST /api/rooms/[code]/kick → player:kicked { playerId }', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await codeCall(roomsKick, room.code, { targetPlayerId: players[1].id })
    expect(res.status).toBe(200)

    expect(lastPublishEvent()).toBe('player:kicked')
    expect(keysOf(lastPublishPayload())).toEqual(['playerId'])
    expect(lastPublishPayload().playerId).toBe(players[1].id)
  })

  it('POST /api/rooms/[code]/leave → player:left { playerId }', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const res = await codeCall(roomsLeave, room.code, undefined)
    expect(res.status).toBe(200)

    expect(lastPublishEvent()).toBe('player:left')
    expect(keysOf(lastPublishPayload())).toEqual(['playerId'])
  })

  it('POST /api/rooms/[code]/transfer-host → host:transferred { newHostId }', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.player.update({ where: { id: players[0].id }, data: { connected: false } })
    setSessionPlayer(players[1].id)

    const res = await codeCall(roomsTransferHost, room.code, undefined)
    expect(res.status).toBe(200)

    expect(lastPublishEvent()).toBe('host:transferred')
    expect(keysOf(lastPublishPayload())).toEqual(['newHostId'])
  })

  it('POST /api/rooms/[code]/start → game:started { gameId }', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await codeCall(roomsStart, room.code, { modeId: 'who-am-i', contentSource: 'library' })
    expect(res.status).toBe(201)

    expect(lastPublishEvent()).toBe('game:started')
    expect(keysOf(lastPublishPayload())).toEqual(['gameId'])
  })

  it('POST /api/rooms/[code]/session-mode → room:settings-updated { sessionMode }', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await codeCall(roomsSessionMode, room.code, { sessionMode: 'online' })
    expect(res.status).toBe(200)

    expect(lastPublishEvent()).toBe('room:settings-updated')
    expect(keysOf(lastPublishPayload())).toEqual(['sessionMode'])
  })

  // ── A asserção mais importante do arquivo inteiro ──────────────────────────
  it('POST /api/rooms/[code]/lobby-config NUNCA publica customFieldValues (conteúdo secreto do hostCustom)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await codeCall(roomsLobbyConfig, room.code, {
      modeId: 'word-hint',
      contentSource: 'hostCustom',
      rounds: 3,
      customFieldValues: { word: 'PALAVRA SECRETA', hint: 'dica secreta' },
    })
    expect(res.status).toBe(200)

    expect(lastPublishEvent()).toBe('lobby:config-updated')
    const payload = lastPublishPayload()
    expect(Object.prototype.hasOwnProperty.call(payload, 'customFieldValues')).toBe(false)
    expect(keysOf(payload)).not.toContain('customFieldValues')

    const serialized = JSON.stringify(payload)
    expect(serialized).not.toContain('PALAVRA SECRETA')
    expect(serialized).not.toContain('dica secreta')

    // O resto da config (não sensível) continua indo normalmente.
    expect(keysOf(payload)).toEqual(['contentSource', 'modeId', 'rounds'])
  })

  // ── Fluxo word-hint: next-phase, vote, clue, skip-turn, guess, reset ───────
  describe('fluxo word-hint', () => {
    it('next-phase → phase:changed { phase, gameId }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })
      await playThroughClueGiving(game.id) // -> discussion
      setSessionPlayer(players[0].id)

      const res = await gameCall(gamesNextPhase, game.id, undefined)
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('phase:changed')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId', 'phase'])
    })

    it('clue → turn:changed { gameId, clueOrder } e depois phase:changed no último', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })

      const g = await prisma.game.findUnique({ where: { id: game.id } })
      const snap = g!.configSnap as Record<string, unknown>
      const turnOrder = snap.turnOrder as string[]

      setSessionPlayer(turnOrder[0])
      const res1 = await gameCall(gamesClue, game.id, { text: 'dica um' })
      expect(res1.status).toBe(200)
      expect(lastPublishEvent()).toBe('turn:changed')
      expect(keysOf(lastPublishPayload())).toEqual(['clueOrder', 'gameId'])

      // Termina o resto da roda pra forçar o phase:changed no último jogador.
      for (let i = 1; i < turnOrder.length; i++) {
        setSessionPlayer(turnOrder[i])
        await gameCall(gamesClue, game.id, { text: `dica ${i}` })
      }
      expect(lastPublishEvent()).toBe('phase:changed')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId', 'phase'])
    })

    it('skip-turn → evento dinâmico { phase }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })
      setSessionPlayer(players[0].id)

      const res = await gameCall(gamesSkipTurn, game.id, undefined)
      expect(res.status).toBe(200)

      expect(keysOf(lastPublishPayload())).toEqual(['phase'])
    })

    it('vote → vote:cast { gameId } (submitVote nunca muda fase sozinho — quem fecha a votação é o host via next-phase)', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })
      await playThroughClueGiving(game.id)
      await advancePhase(game.id, players[0].id) // discussion -> voting

      const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
      const nonDealer = assignments.filter((a) => !a.isDealer)
      const voter1 = nonDealer[0]
      const target = nonDealer.find((a) => a.playerId !== voter1.playerId)!

      setSessionPlayer(voter1.playerId)
      const res1 = await gameCall(gamesVote, game.id, { targetId: target.playerId })
      expect(res1.status).toBe(200)
      expect(lastPublishEvent()).toBe('vote:cast')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId'])

      // Fechar a votação de fato é feito pelo host via next-phase (já coberto
      // pelo teste dedicado desse endpoint), então a forma { phase, gameId }
      // de phase:changed é verificada ali, não aqui.
    })

    it('guess (impostor) → phase:changed { phase: "reveal", gameId } — nunca o palpite', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, {
        modeId: 'word-hint',
        contentSource: 'library',
        rounds: 1,
        winRule: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      })
      await playThroughClueGiving(game.id)
      await advancePhase(game.id, players[0].id) // discussion -> voting

      const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
      const impostor = assignments.find((a) => a.role === 'impostor')!
      const civilians = assignments.filter((a) => a.role === 'civilian')
      for (const civ of civilians) {
        await submitVote(game.id, civ.playerId, impostor.playerId)
      }
      await advancePhase(game.id, players[0].id) // voting -> impostorGuess

      setSessionPlayer(impostor.playerId)
      const res = await gameCall(gamesGuess, game.id, { guess: 'um chute qualquer' })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('phase:changed')
      const payload = lastPublishPayload()
      expect(keysOf(payload)).toEqual(['gameId', 'phase'])
      expect(payload.phase).toBe('reveal')
    })

    it('reset → game:reset-to-lobby { gameId }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library', rounds: 1 })
      setSessionPlayer(players[0].id)

      const res = await gameCall(gamesReset, game.id, undefined)
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('game:reset-to-lobby')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId'])
    })
  })

  // ── Fluxo top10-duvido: answer, challenge ──────────────────────────────────
  describe('fluxo top10-duvido', () => {
    it('answer → answer:submitted { gameId } — nunca o texto da resposta', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })

      const state = await getPublicGameState(game.id)
      const answerer = state!.currentTurnPlayerId!
      setSessionPlayer(answerer)

      const res = await gameCall(gamesAnswer, game.id, { text: 'resposta bem secreta' })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('answer:submitted')
      const payload = lastPublishPayload()
      expect(keysOf(payload)).toEqual(['gameId'])
      expect(JSON.stringify(payload)).not.toContain('resposta bem secreta')
    })

    it('challenge → phase:changed OU answer:resolved { gameId }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'top10-duvido', contentSource: 'library', livesPerPlayer: 2 })

      const state = await getPublicGameState(game.id)
      const answerer = state!.currentTurnPlayerId!
      await submitAnswer(game.id, answerer, 'qualquer resposta')
      const challenger = players.find((p) => p.id !== answerer)!.id
      setSessionPlayer(challenger)

      const res = await gameCall(gamesChallenge, game.id, undefined)
      expect(res.status).toBe(200)

      expect(['phase:changed', 'answer:resolved']).toContain(lastPublishEvent())
      const payload = lastPublishPayload()
      if (lastPublishEvent() === 'phase:changed') {
        expect(keysOf(payload)).toEqual(['gameId', 'phase'])
      } else {
        expect(keysOf(payload)).toEqual(['gameId'])
      }
    })
  })

  // ── Fluxo who-knows-you: team-answer, skip, switch-team, rename-team, advance-reveal ──
  describe('fluxo who-knows-you', () => {
    async function startTeamAnswering(roomCode: string, hostId: string) {
      const game = await startGame(roomCode, hostId, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 3 })
      await advancePhase(game.id, hostId) // teamAssign -> teamAnswering
      return game
    }

    it('switch-team → team:switched { gameId }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 3 })

      const state = await getPublicGameState(game.id)
      const teamIds = Object.keys(state!.teams!)
      const myTeamId = teamIds.find((t) => state!.teams![t].some((m) => m.playerId === players[1].id))!
      const otherTeamId = teamIds.find((t) => t !== myTeamId)!
      setSessionPlayer(players[1].id)

      const res = await gameCall(gamesSwitchTeam, game.id, { teamId: otherTeamId })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('team:switched')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId'])
    })

    it('rename-team → team:renamed { gameId }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'who-knows-you', contentSource: 'library', teamsCount: 2, rounds: 3 })

      const state = await getPublicGameState(game.id)
      const teamIds = Object.keys(state!.teams!)
      const myTeamId = teamIds.find((t) => state!.teams![t].some((m) => m.playerId === players[0].id))!
      setSessionPlayer(players[0].id)

      const res = await gameCall(gamesRenameTeam, game.id, { teamId: myTeamId, name: 'Os Invencíveis' })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('team:renamed')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId'])
    })

    it('team-answer → team-answer:submitted { gameId } — nunca a resposta em si', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startTeamAnswering(room.code, players[0].id)

      const state = await getPublicGameState(game.id)
      const teamIds = Object.keys(state!.teams!)
      const teamMembers = state!.teams![teamIds[0]]
      const member = teamMembers[0]
      const question = state!.currentQuestion!
      const value = question.type === 'player' ? teamMembers[0].playerId : 'resposta de time secreta'
      setSessionPlayer(member.playerId)

      const res = await gameCall(gamesTeamAnswer, game.id, { value })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('team-answer:submitted')
      const payload = lastPublishPayload()
      expect(keysOf(payload)).toEqual(['gameId'])
      expect(JSON.stringify(payload)).not.toContain('resposta de time secreta')
    })

    it('skip-team-answer → phase:changed { gameId, phase }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startTeamAnswering(room.code, players[0].id)

      const state = await getPublicGameState(game.id)
      const teamIds = Object.keys(state!.teams!)
      const question = state!.currentQuestion!
      // Time A responde de verdade pra deixar Time B pendente.
      const teamA = state!.teams![teamIds[0]]
      const teamAIds = teamA.map((m) => m.playerId)
      const teamAAnswer = question.type === 'player' ? teamAIds[0] : 'resposta de teste'
      for (const m of teamA) {
        await submitTeamAnswer(game.id, m.playerId, teamAAnswer)
      }
      setSessionPlayer(players[0].id)

      const res = await gameCall(gamesSkipTeamAnswer, game.id, undefined)
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('phase:changed')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId', 'phase'])
    })

    it('advance-reveal → phase:changed { gameId } (sem phase)', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startTeamAnswering(room.code, players[0].id)

      const state = await getPublicGameState(game.id)
      const teamIds = Object.keys(state!.teams!)
      const question = state!.currentQuestion!
      for (const teamId of teamIds) {
        const members = state!.teams![teamId]
        const memberIds = members.map((m) => m.playerId)
        const value = question.type === 'player' ? memberIds[0] : 'resposta de teste'
        for (const m of members) {
          await submitTeamAnswer(game.id, m.playerId, value)
        }
      }
      setSessionPlayer(players[0].id)

      const res = await gameCall(gamesAdvanceReveal, game.id, undefined)
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('phase:changed')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId'])
    })
  })

  // ── Fluxo who-am-i: character-vote, character-write, character-guess ──────
  describe('fluxo who-am-i', () => {
    it('character-vote → phase:changed OU character:vote-cast { gameId }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })

      const g = await prisma.game.findUnique({ where: { id: game.id } })
      const snap = g!.configSnap as Record<string, unknown>
      const assignQueue = snap.assignQueue as string[]
      const targetId = assignQueue[0]
      const voter = players.find((p) => p.id !== targetId)!

      setSessionPlayer(voter.id)
      const res = await gameCall(gamesCharacterVote, game.id, { candidateIndex: 0 })
      expect(res.status).toBe(200)

      expect(['phase:changed', 'character:vote-cast']).toContain(lastPublishEvent())
      const payload = lastPublishPayload()
      if (lastPublishEvent() === 'phase:changed') {
        expect(keysOf(payload)).toEqual(['gameId', 'phase'])
      } else {
        expect(keysOf(payload)).toEqual(['gameId'])
      }
    })

    it('character-write → phase:changed OU character:assigned { gameId } — nunca o personagem escrito', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })

      const g = await prisma.game.findUnique({ where: { id: game.id } })
      const writerOf = (g!.configSnap as Record<string, unknown>).writerOf as Record<string, string>
      const writerId = Object.values(writerOf)[0]
      setSessionPlayer(writerId)

      const res = await gameCall(gamesCharacterWrite, game.id, { character: 'Personagem Secreto' })
      expect(res.status).toBe(200)

      expect(['phase:changed', 'character:assigned']).toContain(lastPublishEvent())
      const payload = lastPublishPayload()
      if (lastPublishEvent() === 'phase:changed') {
        expect(keysOf(payload)).toEqual(['gameId', 'phase'])
      } else {
        expect(keysOf(payload)).toEqual(['gameId'])
      }
      expect(JSON.stringify(payload)).not.toContain('Personagem Secreto')
    })

    it('character-guess → guess:attempt { gameId, playerId, nick, color, correct } — nunca o texto do palpite', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })

      // Encerra characterAssign votando o candidato 0 pra todo mundo até virar discussion.
      let iterations = 0
      while (iterations < 20) {
        iterations++
        const g = await prisma.game.findUnique({ where: { id: game.id } })
        if (g?.phase !== 'characterAssign') break
        const snap = g.configSnap as Record<string, unknown>
        const targetId = (snap.assignQueue as string[])[0]
        const voters = players.filter((p) => p.id !== targetId)
        for (const voter of voters) {
          const state = (await getWhoAmIState(game.id, voter.id)) as { alreadyVoted?: boolean }
          if (state.alreadyVoted) continue
          await submitCharacterVote(game.id, voter.id, 0)
        }
      }

      setSessionPlayer(players[0].id)
      const res = await gameCall(gamesCharacterGuess, game.id, { guess: 'um chute qualquer' })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('guess:attempt')
      const payload = lastPublishPayload()
      expect(keysOf(payload)).toEqual(['color', 'correct', 'gameId', 'nick', 'playerId'])
      expect(JSON.stringify(payload)).not.toContain('um chute qualquer')
    })
  })

  // ── Fluxo quem-sabe-mais: submit-guess, submit-bet, skip-pending-guesses ──
  describe('fluxo quem-sabe-mais', () => {
    async function currentAnswer(gameId: string): Promise<number> {
      const g = await prisma.game.findUnique({ where: { id: gameId } })
      const snap = g!.configSnap as Record<string, unknown>
      return snap.qsmCurrentAnswer as number
    }

    it('submit-guess (rodada não fecha) → guess:submitted { gameId } — nunca o valor', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
      const answer = await currentAnswer(game.id)
      setSessionPlayer(players[0].id)

      const res = await gameCall(gamesSubmitGuess, game.id, { value: answer - 1 })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('guess:submitted')
      // Whitelist exata de chaves — a única forma do valor/resposta vazar
      // seria via uma chave nova ('value'/'answer'/etc.), o que este toEqual
      // já pega. Checar substring do valor numérico no JSON é frágil (o
      // próprio gameId/cuid pode conter os mesmos dígitos por coincidência).
      expect(keysOf(lastPublishPayload())).toEqual(['gameId'])
    })

    it('submit-guess (fecha a rodada) → phase:changed { gameId, phase }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
      const answer = await currentAnswer(game.id)
      setSessionPlayer(players[0].id)
      await gameCall(gamesSubmitGuess, game.id, { value: answer - 1 })

      setSessionPlayer(players[1].id)
      const res = await gameCall(gamesSubmitGuess, game.id, { value: answer - 2 })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('phase:changed')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId', 'phase'])
    })

    it('submit-bet → bet:submitted { gameId } — nunca alvo/valor', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })
      const answer = await currentAnswer(game.id)
      await submitGuess(game.id, players[0].id, answer - 1)
      await submitGuess(game.id, players[1].id, answer - 2)

      setSessionPlayer(players[0].id)
      const res = await gameCall(gamesSubmitBet, game.id, { targetPlayerId: players[0].id, amount: 0 })
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('bet:submitted')
      const payload = lastPublishPayload()
      expect(keysOf(payload)).toEqual(['gameId'])
      expect(JSON.stringify(payload)).not.toContain(players[0].id)
    })

    it('skip-pending-guesses → phase:changed { gameId, phase }', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
      await submitGuess(game.id, players[0].id, 1)

      setSessionPlayer(players[0].id)
      const res = await gameCall(gamesSkipPendingGuesses, game.id, undefined)
      expect(res.status).toBe(200)

      expect(lastPublishEvent()).toBe('phase:changed')
      expect(keysOf(lastPublishPayload())).toEqual(['gameId', 'phase'])
    })
  })
})
