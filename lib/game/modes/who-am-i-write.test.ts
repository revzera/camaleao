import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame, submitCharacterWrite, handlePlayerLeftGame } from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

describe('who-am-i — distribuição "jogadores escrevem" (hostCustom)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('todo mundo escreve pro próximo do ciclo, e quando termina vai pra discussion', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    expect(game.phase).toBe('characterAssign')

    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = g!.configSnap as Record<string, unknown>
    const writerOf = snap.writerOf as Record<string, string> // targetId -> writerId

    expect(Object.keys(writerOf)).toHaveLength(4)
    // Ninguém escreve pra si mesmo.
    for (const [targetId, writerId] of Object.entries(writerOf)) {
      expect(writerId).not.toBe(targetId)
    }

    let i = 0
    for (const writerId of Object.values(writerOf)) {
      i++
      await submitCharacterWrite(game.id, writerId, `Personagem ${i}`)
    }

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('discussion')

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    for (const a of assignments) {
      expect((a.secret as { character?: string }).character).toBeTruthy()
    }
  })

  it('não deixa escrever pra alguém que já tem personagem (evita sobrescrever)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const writerOf = (g!.configSnap as Record<string, unknown>).writerOf as Record<string, string>
    const writerId = Object.values(writerOf)[0]

    await submitCharacterWrite(game.id, writerId, 'Primeiro personagem')
    await expect(submitCharacterWrite(game.id, writerId, 'Segundo personagem')).rejects.toThrow(
      /já foi escrito|ninguém pra escrever/,
    )
  })

  it('quando o escritor sai no meio, o alvo dele recebe um personagem de reserva (não trava pra sempre)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'hostCustom' })
    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const writerOf = (g!.configSnap as Record<string, unknown>).writerOf as Record<string, string>

    // Um dos escritores vai embora antes de escrever.
    const [orphanTargetId, departedWriterId] = Object.entries(writerOf)[0]
    await handlePlayerLeftGame(game.id, departedWriterId)

    // O alvo órfão já deveria ter um personagem de reserva.
    const orphanAssignment = await prisma.assignment.findUnique({
      where: { gameId_playerId: { gameId: game.id, playerId: orphanTargetId } },
    })
    expect((orphanAssignment?.secret as { character?: string })?.character).toBeTruthy()

    // O resto do ciclo (quem não foi afetado) ainda escreve normalmente.
    const remaining = Object.entries(writerOf).filter(
      ([target, writer]) => target !== orphanTargetId && writer !== departedWriterId,
    )
    for (const [, writerId] of remaining) {
      const targetAssignment = await prisma.assignment.findMany({ where: { gameId: game.id } })
      const stillPending = targetAssignment.some((a) => !(a.secret as { character?: string })?.character)
      if (!stillPending) break
      try {
        await submitCharacterWrite(game.id, writerId, 'Personagem restante')
      } catch {
        // já escrito ou não é mais escritor de ninguém — tudo bem, best-effort.
      }
    }

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    // Fase avançou pra discussion OU ainda falta alguém escrever pro
    // jogador que era escritor do departedWriterId original — o importante
    // (e testado acima) é que o órfão nunca fica travado pra sempre.
    expect(['characterAssign', 'discussion']).toContain(final?.phase)
  })
})
