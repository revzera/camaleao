import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { getMode } from '../modes'
import { resolveWinRule } from '../win-rules'
import type { SetupContext, WinRuleId, ContentSourceType } from '../types'

const j = (v: unknown) => v as unknown as Prisma.InputJsonValue

export interface GameConfig {
  modeId: string
  winRule: WinRuleId
  contentSource: ContentSourceType
  impostorCount?: number
  rounds?: number
  category?: string
  // word-hint
  customWord?: string
  customHint?: string
  // hidden-name
  commonTerm?: string
  outlierTerm?: string
}

// ─── Start ────────────────────────────────────────────────────────────────────

export async function startGame(roomCode: string, hostPlayerId: string, config: GameConfig) {
  const room = await prisma.room.findUnique({
    where: { code: roomCode },
    include: { players: { orderBy: { joinedAt: 'asc' } } },
  })
  if (!room) throw new Error('Sala não encontrada')
  if (room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode iniciar')
  if (room.status !== 'LOBBY') throw new Error('Jogo já em andamento')

  const mode = getMode(config.modeId)
  if (room.players.length < mode.minPlayers) {
    throw new Error(`Mínimo de ${mode.minPlayers} jogadores para este modo`)
  }

  const ctx: SetupContext = {
    players: room.players.map((p) => ({ id: p.id, isHost: p.isHost })),
    config: config as unknown as Record<string, unknown>,
    contentSource: config.contentSource,
  }

  const assignments = mode.setup(ctx)

  // Ordem dos turnos: todos os não-dealers, embaralhados, repetidos N rodadas
  const rounds = typeof config.rounds === 'number' && config.rounds >= 1 ? config.rounds : 3
  const singleRound = room.players
    .filter((p) => {
      const a = assignments.find((a) => a.playerId === p.id)
      return a && !a.isDealer
    })
    .map((p) => p.id)
    .sort(() => Math.random() - 0.5)
  const turnOrder = Array.from({ length: rounds }, () => singleRound).flat()

  // Primeira fase real (pula 'setup' que é interno)
  const firstPhase = mode.phases.filter((p) => p !== 'setup')[0] ?? 'discussion'

  const game = await prisma.$transaction(async (tx) => {
    const g = await tx.game.create({
      data: {
        roomId: room.id,
        modeId: config.modeId,
        phase: firstPhase,
        configSnap: j({ ...config, turnOrder }),
      },
    })

    await tx.assignment.createMany({
      data: assignments.map((a) => ({
        gameId: g.id,
        playerId: a.playerId,
        role: a.role,
        isDealer: a.isDealer,
        secret: j(a.secret),
      })),
    })

    await tx.room.update({
      where: { id: room.id },
      data: { status: 'IN_GAME', config: j(config) },
    })

    return g
  })

  return game
}

// ─── Leitura ──────────────────────────────────────────────────────────────────

export async function getActiveGame(roomId: string) {
  return prisma.game.findFirst({
    where: { roomId, endedAt: null },
    orderBy: { startedAt: 'desc' },
  })
}

export async function getPublicGameState(gameId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: {
      clues: {
        orderBy: { order: 'asc' },
        include: { player: { select: { nick: true } } },
      },
      room: {
        include: {
          players: {
            select: { id: true, nick: true, color: true, isHost: true, connected: true },
            orderBy: { joinedAt: 'asc' },
          },
        },
      },
    },
  })
  if (!game) return null

  const snap = game.configSnap as Record<string, unknown>
  const turnOrder = (snap.turnOrder as string[]) ?? []

  const votes = await prisma.vote.findMany({ where: { gameId }, select: { voterId: true } })
  const voteCount = votes.length

  const eligibleVoters = await prisma.assignment.count({
    where: { gameId, isDealer: false },
  })

  return {
    id: game.id,
    phase: game.phase,
    modeId: game.modeId,
    turnOrder,
    currentTurnPlayerId:
      game.phase === 'clueGiving' ? (turnOrder[game.clues.length] ?? null) : null,
    clues: game.clues.map((c) => ({
      playerId: c.playerId,
      nick: c.player.nick,
      text: c.text,
      order: c.order,
    })),
    voteCount,
    votedPlayerIds: votes.map((v) => v.voterId),
    eligibleVoters,
    result: game.result as {
      winner: string
      impostorIds: string[]
      eliminatedId: string | null
      reason: string
    } | null,
    players: game.room.players,
  }
}

// ─── Dica ─────────────────────────────────────────────────────────────────────

export async function submitClue(gameId: string, playerId: string, text: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { clues: true },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'clueGiving') throw new Error('Não é fase de dicas')

  const snap = game.configSnap as Record<string, unknown>
  const turnOrder = snap.turnOrder as string[]
  const currentIndex = game.clues.length

  if (turnOrder[currentIndex] !== playerId) throw new Error('Não é a sua vez')

  const clue = await prisma.clue.create({
    data: { gameId, playerId, text: text.trim(), order: currentIndex },
  })

  // Auto-avança para discussion quando todos derem dica
  const nextIndex = currentIndex + 1
  if (nextIndex >= turnOrder.length) {
    await prisma.game.update({ where: { id: gameId }, data: { phase: 'discussion' } })
    return { clue, phaseChanged: 'discussion' as const }
  }

  return { clue, phaseChanged: null }
}

// ─── Avanço de fase ───────────────────────────────────────────────────────────

const phaseFlow: Record<string, string> = {
  clueGiving: 'discussion', // host pode encerrar dicas antes do tempo
  discussion: 'voting',
  voting: 'reveal',         // host pode forçar fechamento da votação
  impostorGuess: 'reveal',
}

export async function advancePhase(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode avançar a fase')

  const next = phaseFlow[game.phase]
  if (!next) throw new Error(`Não é possível avançar a partir de: ${game.phase}`)

  // voting→reveal precisa rodar o reveal (apurar votos)
  if (next === 'reveal') {
    const snap = game.configSnap as Record<string, unknown>
    const winRule = snap.winRule as string
    if (winRule === 'IMPOSTOR_VOTED_BUT_GUESSES_WINS' && game.phase === 'voting') {
      await prisma.game.update({ where: { id: gameId }, data: { phase: 'impostorGuess' } })
      return 'impostorGuess'
    }
    await revealGame(gameId)
    return 'reveal'
  }

  await prisma.game.update({ where: { id: gameId }, data: { phase: next } })
  return next
}

// ─── Pular turno (host) ───────────────────────────────────────────────────────

export async function skipTurn(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { clues: true, room: { select: { hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode pular turno')
  if (game.phase !== 'clueGiving') throw new Error('Não é fase de dicas')

  const snap = game.configSnap as Record<string, unknown>
  const turnOrder = snap.turnOrder as string[]
  const currentIndex = game.clues.length
  if (currentIndex >= turnOrder.length) throw new Error('Todos já jogaram')

  await prisma.clue.create({
    data: { gameId, playerId: turnOrder[currentIndex], text: '—', order: currentIndex },
  })

  const nextIndex = currentIndex + 1
  if (nextIndex >= turnOrder.length) {
    await prisma.game.update({ where: { id: gameId }, data: { phase: 'discussion' } })
    return { phaseChanged: 'discussion' as const }
  }
  return { phaseChanged: null }
}

// ─── Voto ─────────────────────────────────────────────────────────────────────

export async function submitVote(gameId: string, voterId: string, targetId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'voting') throw new Error('Não é fase de votação')

  if (voterId === targetId) throw new Error('Você não pode votar em si mesmo')

  // Permite mudar o voto: exclui voto anterior se existir
  await prisma.vote.deleteMany({ where: { gameId, voterId, phase: game.phase } })

  await prisma.vote.create({
    data: { gameId, voterId, targetId, phase: game.phase },
  })

  // Auto-avança quando todos votaram
  const voteCount = await prisma.vote.count({ where: { gameId } })
  const eligibleVoters = await prisma.assignment.count({ where: { gameId, isDealer: false } })

  if (voteCount >= eligibleVoters) {
    const snap = game.configSnap as Record<string, unknown>
    const winRule = snap.winRule as string

    // Regra B → fase de palpite; demais → reveal direto
    if (winRule === 'IMPOSTOR_VOTED_BUT_GUESSES_WINS') {
      await prisma.game.update({ where: { id: gameId }, data: { phase: 'impostorGuess' } })
      return { phaseChanged: 'impostorGuess' as const }
    }

    await revealGame(gameId)
    return { phaseChanged: 'reveal' as const }
  }

  return { phaseChanged: null }
}

// ─── Palpite do impostor (regra B) ────────────────────────────────────────────

export async function submitImpostorGuess(gameId: string, impostorId: string, guess: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'impostorGuess') throw new Error('Não é fase de palpite')

  const assignment = await prisma.assignment.findUnique({
    where: { gameId_playerId: { gameId, playerId: impostorId } },
  })
  if (assignment?.role !== 'impostor') throw new Error('Apenas o impostor pode palpitar')

  // Salva o palpite no configSnap
  const snap = game.configSnap as Record<string, unknown>
  await prisma.game.update({
    where: { id: gameId },
    data: { configSnap: { ...snap, impostorGuess: guess.trim() } },
  })

  await revealGame(gameId)
  return { phaseChanged: 'reveal' as const }
}

// ─── Reveal ───────────────────────────────────────────────────────────────────

async function revealGame(gameId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: {
      assignments: true,
      votes: true,
    },
  })
  if (!game) throw new Error('Jogo não encontrado')

  const snap = game.configSnap as Record<string, unknown>
  const winRule = snap.winRule as string
  const impostorGuess = snap.impostorGuess as string | undefined

  // Busca a palavra correta para validar palpite da regra B
  const impostorAssignment = game.assignments.find((a) => a.role === 'impostor')
  const civilianSecret = game.assignments.find((a) => a.role === 'civilian')?.secret as Record<
    string,
    unknown
  > | null
  const correctWord = (civilianSecret?.word as string) ?? ''

  const result = resolveWinRule({
    assignments: game.assignments.map((a) => ({
      playerId: a.playerId,
      role: a.role as 'civilian' | 'impostor',
      isDealer: a.isDealer,
      secret: a.secret as Record<string, unknown>,
    })),
    votes: game.votes.map((v) => ({ voterId: v.voterId, targetId: v.targetId })),
    impostorGuess,
    winRuleId: winRule as import('../types').WinRuleId,
    config: { correctGuess: correctWord.toLowerCase(), ...snap },
  })

  // Inclui segredos revelados no resultado para a tela de reveal
  const impostorAssignmentFull = game.assignments.find((a) => a.role === 'impostor')
  const civilianAssignmentFull = game.assignments.find((a) => a.role === 'civilian')
  const revealSecrets = {
    civilian: civilianAssignmentFull?.secret as Record<string, unknown> | undefined,
    impostor: impostorAssignmentFull?.secret as Record<string, unknown> | undefined,
  }

  await prisma.game.update({
    where: { id: gameId },
    data: { phase: 'reveal', result: j({ ...result, revealSecrets }), endedAt: new Date() },
  })

  return result
}

// ─── Reset para lobby ─────────────────────────────────────────────────────────

export async function resetToLobby(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { id: true, hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode resetar')

  await prisma.room.update({
    where: { id: game.roomId },
    data: { status: 'LOBBY' },
  })

  // Garante que o game está marcado como encerrado
  if (!game.endedAt) {
    await prisma.game.update({ where: { id: gameId }, data: { endedAt: new Date() } })
  }
}
