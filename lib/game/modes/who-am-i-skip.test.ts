import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, skipPendingCharacterWrites, submitCharacterVote } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

// Escape hatch do host quando a distribuição de personagens ("characterAssign")
// trava esperando alguém que nunca vai responder — sem isso, a partida ficava
// presa pra sempre (ver ADR-004: skipPendingAnswers/skipTeamAnswerPending já
// tinham esse recurso em outros modos, who-am-i não).
describe('who-am-i — skipPendingCharacterWrites (escape hatch do host)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('assignMethod "write": preenche todos os pendentes com personagem de reserva e avança pra discussion', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    expect(game.phase).toBe('characterAssign')

    const result = await skipPendingCharacterWrites(game.id, players[0].id)
    expect(result.phaseChanged).toBe('discussion')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('discussion')

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    for (const a of assignments) {
      expect((a.secret as { character?: string }).character).toBeTruthy()
    }
  })

  it('assignMethod "vote": fecha a rodada do alvo atual mesmo sem quórum de votos e segue a fila', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    expect(game.phase).toBe('characterAssign')

    const before = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = before!.configSnap as Record<string, unknown>
    const assignQueue = snap.assignQueue as string[]
    const firstTargetId = assignQueue[0]

    // Um único voto chega — nunca fecha quórum sozinho (faltam outros 2 votantes).
    const voter = players.find((p) => p.id !== firstTargetId)!
    await submitCharacterVote(game.id, voter.id, 0)

    const result = await skipPendingCharacterWrites(game.id, players[0].id)
    expect(result.phaseChanged === null || result.phaseChanged === 'discussion').toBe(true)

    const targetAssignment = await prisma.assignment.findUnique({
      where: { gameId_playerId: { gameId: game.id, playerId: firstTargetId } },
    })
    expect((targetAssignment?.secret as { character?: string })?.character).toBeTruthy()
  })

  it('não-host não pode pular', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })

    await expect(skipPendingCharacterWrites(game.id, players[1].id)).rejects.toThrow(/Apenas o host/)
  })
})
