import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, advancePhase, getPublicGameState, submitVote } from './index'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '../testing/db-helpers'


// TIE_REVOTE ainda não é selecionável pela UI (nenhum modo declara em
// supportedWinRules — ver CLAUDE.md §8, sub-opção da regra D), mas o
// mecanismo no engine já existe e é testável passando winRule direto.
describe('revoto em caso de empate (winRule TIE_REVOTE)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('empate real reabre a votação em vez de resolver, e incrementa revoteCount', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'TIE_REVOTE',
    })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id) // discussion -> voting

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const ids = assignments.map((a) => a.playerId)
    // Round-robin: cada um vota no próximo — 4 alvos diferentes, todos com 1
    // voto, empate total.
    for (let i = 0; i < ids.length; i++) {
      await submitVote(game.id, ids[i], ids[(i + 1) % ids.length])
    }

    const phaseAfter = await advancePhase(game.id, players[0].id)
    expect(phaseAfter).toBe('voting') // não foi pro reveal — reabriu

    const gameState = await prisma.game.findUnique({ where: { id: game.id } })
    expect(gameState?.phase).toBe('voting')
    const snap = gameState?.configSnap as Record<string, unknown>
    expect(snap.revoteCount).toBe(1)

    expect((await getPublicGameState(game.id))?.votingRound).toBe(1)

    // Votos antigos foram limpos — ninguém votou ainda nesta nova rodada.
    const remainingVotes = await prisma.vote.count({ where: { gameId: game.id } })
    expect(remainingVotes).toBe(0)

    // Segunda rodada: dessa vez sem empate — resolve normalmente.
    const impostor = assignments.find((a) => a.role === 'impostor')!
    const civilians = assignments.filter((a) => a.role === 'civilian')
    for (const civ of civilians) {
      await submitVote(game.id, civ.playerId, impostor.playerId)
    }
    const finalPhase = await advancePhase(game.id, players[0].id)
    expect(finalPhase).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { winner: string; eliminatedId: string | null } | null
    expect(result?.winner).toBe('civilian')
    expect(result?.eliminatedId).toBe(impostor.playerId)
  })

  it('depois do teto de revotos (MAX_REVOTES), empate persistente resolve como impostor vence sem eliminação', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      rounds: 1,
      winRule: 'TIE_REVOTE',
    })
    await playThroughClueGiving(game.id)
    await advancePhase(game.id, players[0].id) // discussion -> voting

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const ids = assignments.map((a) => a.playerId)

    // Empata 3 vezes seguidas (1ª tenta revoto, 2ª tenta revoto, 3ª já
    // passou do teto de 2 revotos e cai no desfecho padrão).
    let lastPhase: string | null = null
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < ids.length; i++) {
        await submitVote(game.id, ids[i], ids[(i + 1) % ids.length])
      }
      lastPhase = await advancePhase(game.id, players[0].id)
    }

    expect(lastPhase).toBe('reveal')
    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { winner: string; eliminatedId: string | null } | null
    expect(result?.winner).toBe('impostor')
    expect(result?.eliminatedId).toBeNull()
  })
})
