import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import {
  startGame,
  submitCharacterVote,
  getWhoAmIState,
  submitCharacterGuess,
  handlePlayerLeftGame,
} from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

describe('who-am-i — distribuição "sistema + votação"', () => {
  let roomId: string | null = null

  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  // Timeout ampliado: este teste é justamente o da MECÂNICA de votação, então
  // roda o loop real (~12 transações interativas sequenciais com FOR UPDATE
  // contra o Neon, ~28s) — não dá pra usar o atalho seedWhoAmIToDiscussion sem
  // deixar de testar o que ele testa. Não é hang, é volume de round-trips.
  // Ver [[project-prisma-neon-transaction-hang]].
  it('vota até todo mundo ter personagem e chega em discussion', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    expect(game.phase).toBe('characterAssign')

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

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('discussion')

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    expect(assignments).toHaveLength(4)
    for (const a of assignments) {
      expect((a.secret as { character?: string }).character).toBeTruthy()
    }
  }, 90_000)

  // Bug real de playtest (commit d6ee51e / a antes dele): quando um jogador
  // saía no meio da votação, o cálculo de "quantos votos faltam" não
  // excluía quem já tinha saído — a rodada travava esperando um voto que
  // nunca mais viria, deixando o alvo daquela rodada sem personagem pra
  // sempre (e o palpite dele quebrado depois).
  it('não trava a votação quando um jogador sai no meio, sem ter votado ainda', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })

    const g0 = await prisma.game.findUnique({ where: { id: game.id } })
    const snap0 = g0!.configSnap as Record<string, unknown>
    const targetId = (snap0.assignQueue as string[])[0]
    const voters = players.filter((p) => p.id !== targetId)

    // Um dos votantes (não o alvo) vai embora sem ter votado ainda.
    const departed = voters[0]
    const remaining = voters.slice(1)

    await handlePlayerLeftGame(game.id, departed.id)

    // O(s) voto(s) restante(s) devem ser suficientes pra fechar a rodada
    // sozinhos, sem esperar o jogador que já saiu.
    for (const voter of remaining) {
      await submitCharacterVote(game.id, voter.id, 0)
    }

    const targetAssignment = await prisma.assignment.findUnique({
      where: { gameId_playerId: { gameId: game.id, playerId: targetId } },
    })
    expect((targetAssignment?.secret as { character?: string })?.character).toBeTruthy()
  })

  it('encerra sozinho (vai pra reveal) quando o último jogador acerta o palpite', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })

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

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    for (let i = 0; i < players.length; i++) {
      const a = assignments.find((x) => x.playerId === players[i].id)!
      const character = (a.secret as { character: string }).character
      const res = await submitCharacterGuess(game.id, players[i].id, character)
      expect(res.correct).toBe(true)
      if (i === players.length - 1) {
        expect(res.phaseChanged).toBe('reveal')
      }
    }

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('reveal')
  })
})
