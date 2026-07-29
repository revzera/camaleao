import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import {
  startGame, advancePhase, getPublicGameState, resolveExpiredTimers,
  submitGuess, advanceReveal, skipPendingAnswers,
} from './index'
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

  it('quem-sabe-mais: palpite com deadline vencido fecha sozinho ao ler o estado público, sem host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2, answerTimeSec: 20,
    })

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    expect(before?.phase).toBe('answering')
    const snap = before!.configSnap as Record<string, unknown>
    expect(snap.turnExpiresAt).toBeTypeOf('number')

    await prisma.game.update({
      where: { id: game.id },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() - 1000 }) },
    })

    const state = await getPublicGameState(game.id)
    expect(state?.phase).toBe('roundReveal')
  })

  it('quem-sabe-mais: default de 15s é aplicado quando o host não escolhe nada', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })

    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = dbGame!.configSnap as Record<string, unknown>
    expect(snap.answerTimeSec).toBe(15)
    const secsLeft = Math.round(((snap.turnExpiresAt as number) - Date.now()) / 1000)
    expect(secsLeft).toBeGreaterThan(10)
    expect(secsLeft).toBeLessThanOrEqual(15)
  })

  it('quem-sabe-mais: rodada nova reaberta por advanceReveal NÃO fecha sozinha assim que abre (regressão) — turnExpiresAt tem que valer pra rodada nova, nunca herdar deadline vencido da rodada anterior', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2, answerTimeSec: 15,
    })

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    const answer1 = (before!.configSnap as Record<string, unknown>).qsmCurrentAnswer as number

    // Fecha a rodada 1 rápido (todo mundo respondeu) — o timer daquela
    // rodada fica pra trás em configSnap sem ser explicitamente limpo.
    await submitGuess(game.id, players[0].id, answer1 - 1)
    const r1 = await submitGuess(game.id, players[1].id, answer1 - 2)
    expect(r1.phaseChanged).toBe('roundReveal')

    // Revela a rodada 1 até o fim — isso reabre a rodada 2 em 'answering'
    // via mode.actions.advanceReveal.
    let phaseChanged: string | null = null
    for (let i = 0; i < 30 && !phaseChanged; i++) {
      phaseChanged = (await advanceReveal(game.id, players[0].id)).phaseChanged
    }
    expect(phaseChanged).toBe('answering')

    // Regressão: no exato instante em que a rodada 2 abre, qualquer poll
    // (aqui simulado chamando resolveExpiredTimers direto, igual
    // getPublicGameState faria) NÃO pode fechá-la — o prazo é da rodada NOVA,
    // recém-armado, não pode já estar vencido.
    await resolveExpiredTimers(game.id)
    const dbGame = await prisma.game.findUnique({ where: { id: game.id } })
    expect(dbGame?.phase).toBe('answering')

    // E o palpite dos dois jogadores realmente é aceito na rodada nova.
    const answer2 = (dbGame!.configSnap as Record<string, unknown>).qsmCurrentAnswer as number
    await submitGuess(game.id, players[0].id, answer2 - 1)
    const r2 = await submitGuess(game.id, players[1].id, answer2 - 2)
    expect(r2.phaseChanged).toBe('betting')

    await skipPendingAnswers(game.id, players[0].id)
  })
})
