import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { startGame, advancePhase, getPublicGameState, resolveExpiredTimers } from './index'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '../testing/db-helpers'

const j = (v: unknown) => v as unknown as Prisma.InputJsonValue

// Não há cron/background job na Vercel (serverless) — a expiração de
// votingExpiresAt/turnExpiresAt só é aplicada de forma preguiçosa, no
// próximo poll de QUALQUER jogador (getPublicGameState -> resolveExpiredTimers).
// Ver CLAUDE.md §3-4 e comentário em lib/game/engine/index.ts.
describe('resolveExpiredTimers — expiração preguiçosa de votação/turno', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('votação com deadline vencido é fechada sozinha ao ler o estado público, sem host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id) // discussion -> voting

    // Simula deadline vencido (ninguém votou) — sem passar hostPlayerId em
    // lugar nenhum, exatamente como um poll comum de qualquer jogador faria.
    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...(await prisma.game.findUnique({ where: { id: game.id } }))!.configSnap as object, votingExpiresAt: Date.now() - 1000 }) },
    })

    const state = await getPublicGameState(game.id)
    expect(state?.phase).toBe('reveal')

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    expect(dbGame?.phase).toBe('reveal')
    expect(dbGame?.result).not.toBeNull()
  })

  it('não faz nada se o deadline de votação ainda não venceu', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id) // discussion -> voting

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = before!.configSnap as Record<string, unknown>
    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, votingExpiresAt: Date.now() + 60_000 }) },
    })

    await resolveExpiredTimers(game.id)

    const after = await prisma.game.findUnique({ where: { id: game.id } })
    expect(after?.phase).toBe('voting')
  })

  it('é idempotente: chamar duas vezes seguidas não dá erro nem reprocessa', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id) // discussion -> voting

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = before!.configSnap as Record<string, unknown>
    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, votingExpiresAt: Date.now() - 1000 }) },
    })

    await resolveExpiredTimers(game.id)
    const afterFirst = await prisma.game.findUnique({ where: { id: game.id } })
    expect(afterFirst?.phase).toBe('reveal')
    const resultAfterFirst = afterFirst?.result

    await expect(resolveExpiredTimers(game.id)).resolves.not.toThrow()

    const afterSecond = await prisma.game.findUnique({ where: { id: game.id } })
    expect(afterSecond?.phase).toBe('reveal')
    expect(afterSecond?.result).toEqual(resultAfterFirst)
  })

  it('turno de dica com deadline vencido pula sozinho (uma vez por chamada), sem host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 2,
      answerTimeSec: 20,
    })

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    expect(before?.phase).toBe('clueGiving')
    const snap = before!.configSnap as Record<string, unknown>
    expect(typeof snap.turnExpiresAt).toBe('number')

    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() - 1000 }) },
    })

    const clueCountBefore = await prisma.clue.count({ where: { gameId: game.id } })
    await resolveExpiredTimers(game.id)
    const clueCountAfter = await prisma.clue.count({ where: { gameId: game.id } })

    // Pulou exatamente 1 turno (registrou 1 dica placeholder), não a rodada
    // inteira de uma vez.
    expect(clueCountAfter).toBe(clueCountBefore + 1)

    const after = await prisma.game.findUnique({ where: { id: game.id } })
    expect(after?.phase).toBe('clueGiving')
  })

  it('não faz nada se o deadline de turno ainda não venceu', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      answerTimeSec: 60,
    })

    const clueCountBefore = await prisma.clue.count({ where: { gameId: game.id } })
    await resolveExpiredTimers(game.id)
    const clueCountAfter = await prisma.clue.count({ where: { gameId: game.id } })
    expect(clueCountAfter).toBe(clueCountBefore)
  })
})

describe('resolveExpiredTimers — quem-sabe-mais (fase answering)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('usa 15s como default quando o host não escolhe answerTimeSec', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais',
      contentSource: 'library',
      rounds: 2,
    })

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    expect(dbGame?.phase).toBe('answering')
    const snap = dbGame!.configSnap as Record<string, unknown>
    expect(snap.answerTimeSec).toBe(15)
    expect(typeof snap.turnExpiresAt).toBe('number')
    expect(snap.turnExpiresAt as number).toBeGreaterThan(Date.now())
    expect(snap.turnExpiresAt as number).toBeLessThanOrEqual(Date.now() + 15_000)
  })

  it('respeita o answerTimeSec escolhido pelo host em vez do default', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais',
      contentSource: 'library',
      rounds: 2,
      answerTimeSec: 30,
    })

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = dbGame!.configSnap as Record<string, unknown>
    expect(snap.answerTimeSec).toBe(30)
  })

  it('rodada de palpite com deadline vencido é fechada sozinha ao ler o estado público, sem host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais',
      contentSource: 'library',
      rounds: 2,
      answerTimeSec: 15,
    })

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    expect(before?.phase).toBe('answering')
    const snap = before!.configSnap as Record<string, unknown>

    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() - 1000 }) },
    })

    const state = await getPublicGameState(game.id)
    // Ninguém palpitou — a rodada fecha (todos desqualificados) e a
    // revelação encenada abre, um jogador por vez.
    expect(state?.phase).toBe('roundReveal')

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    expect(dbGame?.phase).toBe('roundReveal')
  })

  it('não faz nada se o deadline do palpite ainda não venceu', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais',
      contentSource: 'library',
      rounds: 2,
      answerTimeSec: 60,
    })

    await resolveExpiredTimers(game.id)
    const after = await prisma.game.findUnique({ where: { id: game.id } })
    expect(after?.phase).toBe('answering')
  })

  it('é idempotente: chamar duas vezes seguidas não dá erro nem reprocessa', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais',
      contentSource: 'library',
      rounds: 2,
      answerTimeSec: 15,
    })

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = before!.configSnap as Record<string, unknown>
    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() - 1000 }) },
    })

    await resolveExpiredTimers(game.id)
    const afterFirst = await prisma.game.findUnique({ where: { id: game.id } })
    expect(afterFirst?.phase).toBe('roundReveal')

    await expect(resolveExpiredTimers(game.id)).resolves.not.toThrow()
    const afterSecond = await prisma.game.findUnique({ where: { id: game.id } })
    expect(afterSecond?.phase).toBe('roundReveal')
  })
})
