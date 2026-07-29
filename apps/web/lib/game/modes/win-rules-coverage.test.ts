// Cobertura de integração das regras de vitória C (IMPOSTOR_NOT_VOTED_WINS) e
// D (TIE_NO_ELIMINATION) contra o fluxo real do engine (não só a função pura
// de win-rules), nos dois modos que as suportam de verdade via UI
// (word-hint e hidden-name — ver supportedWinRules em cada arquivo de modo).
// A regra A já tem cobertura de integração em word-hint.test.ts/hidden-name.test.ts
// e a regra B em impostor-guess.test.ts; aqui fecha o que faltava.
import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, advancePhase, submitVote } from '../engine'
import { createTestRoom, cleanupTestRoom, playThroughClueGiving } from '../testing/db-helpers'
import type { WinRuleId } from '../types'

async function playToVoting(modeId: string, roomCode: string, hostId: string, winRule: WinRuleId) {
  const game = await startGame(roomCode, hostId, {
    modeId,
    contentSource: 'library',
    rounds: 1,
    winRule,
  })
  await playThroughClueGiving(game.id)
  await advancePhase(game.id, hostId) // discussion -> voting
  return game
}

for (const modeId of ['word-hint', 'hidden-name']) {
  describe(`${modeId} — regra C (IMPOSTOR_NOT_VOTED_WINS), fluxo real`, () => {
    let roomId: string | null = null
    afterEach(async () => {
      if (roomId) await cleanupTestRoom(roomId)
      roomId = null
    })

    it('impostor passa batido: impostor vence', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await playToVoting(modeId, room.code, players[0].id, 'IMPOSTOR_NOT_VOTED_WINS')

      const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
      const impostor = assignments.find((a) => a.role === 'impostor')!
      const civilians = assignments.filter((a) => a.role === 'civilian')
      const scapegoat = civilians[0]
      for (const civ of civilians) {
        if (civ.playerId === scapegoat.playerId) continue
        await submitVote(game.id, civ.playerId, scapegoat.playerId)
      }
      await submitVote(game.id, impostor.playerId, scapegoat.playerId)

      await advancePhase(game.id, players[0].id) // voting -> reveal
      const final = await prisma.game.findUnique({ where: { id: game.id } })
      const result = final?.result as { winner: string; eliminatedId: string | null } | null
      expect(result?.winner).toBe('impostor')
      expect(result?.eliminatedId).toBe(scapegoat.playerId)
    })

    it('impostor é pego: civis vencem', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await playToVoting(modeId, room.code, players[0].id, 'IMPOSTOR_NOT_VOTED_WINS')

      const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
      const impostor = assignments.find((a) => a.role === 'impostor')!
      const civilians = assignments.filter((a) => a.role === 'civilian')
      for (const civ of civilians) {
        await submitVote(game.id, civ.playerId, impostor.playerId)
      }

      await advancePhase(game.id, players[0].id) // voting -> reveal
      const final = await prisma.game.findUnique({ where: { id: game.id } })
      const result = final?.result as { winner: string; eliminatedId: string | null } | null
      expect(result?.winner).toBe('civilian')
      expect(result?.eliminatedId).toBe(impostor.playerId)
    })
  })

  describe(`${modeId} — regra D (TIE_NO_ELIMINATION), fluxo real`, () => {
    let roomId: string | null = null
    afterEach(async () => {
      if (roomId) await cleanupTestRoom(roomId)
      roomId = null
    })

    it('empate real na votação: ninguém eliminado, impostor vence', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await playToVoting(modeId, room.code, players[0].id, 'TIE_NO_ELIMINATION')

      const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
      const ids = assignments.map((a) => a.playerId)
      // Round-robin: cada um vota no próximo — todos com 1 voto, empate total.
      for (let i = 0; i < ids.length; i++) {
        await submitVote(game.id, ids[i], ids[(i + 1) % ids.length])
      }

      const finalPhase = await advancePhase(game.id, players[0].id) // voting -> reveal (sem revoto nesta regra)
      expect(finalPhase).toBe('reveal')

      const final = await prisma.game.findUnique({ where: { id: game.id } })
      const result = final?.result as { winner: string; eliminatedId: string | null } | null
      expect(result?.winner).toBe('impostor')
      expect(result?.eliminatedId).toBeNull()
    })

    it('sem empate: resolve pelos votos reais (impostor pego -> civis vencem)', async () => {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
      roomId = room.id
      const game = await playToVoting(modeId, room.code, players[0].id, 'TIE_NO_ELIMINATION')

      const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
      const impostor = assignments.find((a) => a.role === 'impostor')!
      const civilians = assignments.filter((a) => a.role === 'civilian')
      for (const civ of civilians) {
        await submitVote(game.id, civ.playerId, impostor.playerId)
      }

      await advancePhase(game.id, players[0].id) // voting -> reveal
      const final = await prisma.game.findUnique({ where: { id: game.id } })
      const result = final?.result as { winner: string; eliminatedId: string | null } | null
      expect(result?.winner).toBe('civilian')
      expect(result?.eliminatedId).toBe(impostor.playerId)
    })
  })
}
