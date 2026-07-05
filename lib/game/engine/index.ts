import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { getMode } from '../modes'
import { resolveWinRule } from '../win-rules'
import { fuzzyMatch, type MatchTarget } from '../content/library/fuzzy-match'
import type { SetupContext, WinRuleId, ContentSourceType } from '../types'

const j = (v: unknown) => v as unknown as Prisma.InputJsonValue

export interface GameConfig {
  modeId: string
  winRule?: WinRuleId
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
  // top10-duvido
  customItems?: string
  livesPerPlayer?: number
  listId?: string
  excludedCategories?: string[]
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

  const setupResult = mode.setup(ctx)
  const assignments = Array.isArray(setupResult) ? setupResult : setupResult.assignments
  const setupMeta = Array.isArray(setupResult) ? {} : (setupResult.meta ?? {})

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
  const votingExpiresAt = firstPhase === 'voting' ? Date.now() + 30_000 : undefined

  const game = await prisma.$transaction(async (tx) => {
    const g = await tx.game.create({
      data: {
        roomId: room.id,
        modeId: config.modeId,
        phase: firstPhase,
        configSnap: j({ ...config, turnOrder, ...(votingExpiresAt ? { votingExpiresAt } : {}), ...setupMeta }),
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

  // top10-duvido: histórico de respostas, sem revelar valid/matchedItem de
  // respostas nunca duvidadas (ver §5 do CLAUDE.md — sigilo até a duvida acontecer).
  const answers = await prisma.answer.findMany({
    where: { gameId },
    orderBy: { order: 'asc' },
    include: { player: { select: { nick: true } } },
  })

  const pendingAnswerSnap = snap.pendingAnswer as
    | { answerId: string; playerId: string; text: string }
    | null
    | undefined

  return {
    id: game.id,
    phase: game.phase,
    modeId: game.modeId,
    // O tema/categoria é público (precisa ser, senão ninguém sabe o que responder) —
    // só os 10 itens da lista (top10Targets) são segredo e nunca saem daqui.
    top10Title: (snap.top10Title as string | undefined) ?? null,
    turnOrder,
    currentTurnPlayerId:
      game.phase === 'clueGiving'
        ? (turnOrder[game.clues.length] ?? null)
        : game.phase === 'answering'
        ? ((snap.currentTurnPlayerId as string | undefined) ?? null)
        : null,
    clues: game.clues.map((c) => ({
      playerId: c.playerId,
      nick: c.player.nick,
      text: c.text,
      order: c.order,
    })),
    voteCount,
    votedPlayerIds: votes.map((v) => v.voterId),
    eligibleVoters,
    votingExpiresAt: (snap.votingExpiresAt as number | undefined) ?? null,
    livesByPlayer: (snap.livesByPlayer as Record<string, number> | undefined) ?? null,
    pendingAnswer: pendingAnswerSnap
      ? { playerId: pendingAnswerSnap.playerId, text: pendingAnswerSnap.text }
      : null,
    answers: answers.map((a) => ({
      playerId: a.playerId,
      nick: a.player.nick,
      text: a.text,
      order: a.order,
      challenged: a.challengedBy !== null,
      valid: a.challengedBy !== null ? a.valid : null,
    })),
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

  // Ao entrar em voting, grava o timestamp de expiração para sincronizar clientes
  if (next === 'voting') {
    const snap = game.configSnap as Record<string, unknown>
    await prisma.game.update({
      where: { id: gameId },
      data: { phase: next, configSnap: j({ ...snap, votingExpiresAt: Date.now() + 30_000 }) },
    })
    return next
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

  return { phaseChanged: null }
}

// ─── top10-duvido: resposta + duvido ──────────────────────────────────────────

function nextLivingTurnPlayer(
  turnOrder: string[],
  currentId: string,
  lives: Record<string, number>,
): string | null {
  const n = turnOrder.length
  if (n === 0) return null
  const startIdx = turnOrder.indexOf(currentId)
  for (let i = 1; i <= n; i++) {
    const candidate = turnOrder[(startIdx + i) % n]
    if ((lives[candidate] ?? 0) > 0) return candidate
  }
  return null
}

/**
 * Sem prazo: ao responder, o turno já passa pro próximo vivo na hora. A
 * resposta anterior (se ninguém duvidou dela ainda) fica só "sobrescrita" —
 * segue sem revelar nada, exatamente como se o tempo tivesse "acabado" sozinho.
 * Duvidar continua disponível a qualquer momento até a próxima resposta ser dada.
 */
export async function submitAnswer(gameId: string, playerId: string, text: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'answering') throw new Error('Não é fase de respostas')

  const snap = game.configSnap as Record<string, unknown>
  if (snap.currentTurnPlayerId !== playerId) throw new Error('Não é a sua vez')

  const targets = (snap.top10Targets as MatchTarget[]) ?? []
  const matchedItem = fuzzyMatch(text, targets)

  let valid = matchedItem !== null

  if (valid) {
    // Bloqueia repetir literalmente o que já foi dito — isso é visível a todo
    // mundo no log de respostas, não é segredo nenhum, então é justo invalidar
    // (ninguém precisa de conhecimento oculto pra perceber que é repetido).
    const priorAnswers = await prisma.answer.findMany({ where: { gameId }, select: { text: true } })
    const priorTexts: MatchTarget[] = priorAnswers.map((a, i) => ({ id: String(i), names: [a.text] }))
    if (fuzzyMatch(text, priorTexts) !== null) valid = false
  }

  if (valid) {
    // Só bloqueia reivindicação de um item já CONFIRMADO publicamente (duvidado
    // e revelado verdadeiro) quando o texto em si é diferente (ex.: "Nova
    // Delhi" vs "Deli" — mesmo item oculto, grafias diferentes). Uma
    // reivindicação nunca duvidada continua secreta — ninguém pode saber que
    // aquele item já "foi usado" por outra grafia, então não é justo invalidar.
    const alreadyConfirmed = await prisma.answer.findFirst({
      where: { gameId, matchedItem, valid: true, challengedBy: { not: null } },
    })
    if (alreadyConfirmed) valid = false
  }

  const order = await prisma.answer.count({ where: { gameId } })
  const answer = await prisma.answer.create({
    data: { gameId, playerId, text: text.trim(), matchedItem, valid, order },
  })

  const lives = (snap.livesByPlayer as Record<string, number>) ?? {}
  const turnOrder = (snap.answerTurnOrder as string[]) ?? []
  const nextTurn = nextLivingTurnPlayer(turnOrder, playerId, lives)

  // "pending": nenhum campo de verdade (valid/matchedItem) sai daqui — só é
  // revelado se alguém duvidar (ver getPublicGameState).
  await prisma.game.update({
    where: { id: gameId },
    data: {
      configSnap: j({
        ...snap,
        pendingAnswer: { answerId: answer.id, playerId, text: text.trim() },
        currentTurnPlayerId: nextTurn,
      }),
    },
  })

  return { ok: true }
}

export async function submitChallenge(gameId: string, challengerId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'answering') throw new Error('Não é fase de respostas')

  const snap = game.configSnap as Record<string, unknown>
  const pending = snap.pendingAnswer as { answerId: string; playerId: string; text: string } | undefined
  if (!pending) throw new Error('Não há resposta pendente')
  if (pending.playerId === challengerId) throw new Error('Você não pode duvidar da sua própria resposta')

  const lives = { ...((snap.livesByPlayer as Record<string, number>) ?? {}) }
  if ((lives[challengerId] ?? 0) <= 0) throw new Error('Jogador eliminado não pode duvidar')

  const answer = await prisma.answer.update({
    where: { id: pending.answerId },
    data: { challengedBy: challengerId },
  })

  const loserId = answer.valid ? challengerId : pending.playerId
  lives[loserId] = Math.max(0, (lives[loserId] ?? 0) - 1)

  const turnOrder = (snap.answerTurnOrder as string[]) ?? []
  const livingCount = turnOrder.filter((id) => (lives[id] ?? 0) > 0).length

  if (livingCount <= 1) {
    await prisma.game.update({
      where: { id: gameId },
      data: { configSnap: j({ ...snap, livesByPlayer: lives, pendingAnswer: null }) },
    })
    await resolveTop10Reveal(gameId)
    return { phaseChanged: 'reveal' as const }
  }

  // Se quem duvidou era justamente quem estava na vez de responder, duvidar
  // conta como a jogada dele — passa a vez pro próximo, em vez de deixar a vez
  // "esperando" ele responder depois de já ter duvidado. Se for outra pessoa
  // duvidando (fora de turno), não mexe em nada — o turno segue de quem já era.
  let currentTurn = snap.currentTurnPlayerId as string | null
  if (currentTurn === challengerId) {
    currentTurn = nextLivingTurnPlayer(turnOrder, challengerId, lives)
  }

  await prisma.game.update({
    where: { id: gameId },
    data: { configSnap: j({ ...snap, livesByPlayer: lives, pendingAnswer: null, currentTurnPlayerId: currentTurn }) },
  })
  return { phaseChanged: null }
}

async function resolveTop10Reveal(gameId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId }, include: { assignments: true } })
  if (!game) throw new Error('Jogo não encontrado')

  const snap = game.configSnap as Record<string, unknown>
  const answers = await prisma.answer.findMany({
    where: { gameId },
    orderBy: { order: 'asc' },
    include: { player: { select: { nick: true } } },
  })

  const mode = getMode(game.modeId)
  const result = mode.resolveOutcome({
    assignments: game.assignments.map((a) => ({
      playerId: a.playerId,
      role: a.role as 'civilian' | 'impostor',
      isDealer: a.isDealer,
      secret: a.secret as Record<string, unknown>,
    })),
    votes: [],
    winRuleId: 'IMPOSTOR_VOTED_LOSES', // não usado por este modo
    config: snap,
    answers: answers.map((a) => ({
      playerId: a.playerId,
      text: a.text,
      matchedItem: a.matchedItem,
      valid: a.valid,
      challengedBy: a.challengedBy,
      order: a.order,
    })),
  })

  const rawTargets = (snap.top10Targets as { id: string; names: string[]; value?: string }[]) ?? []

  const top10Reveal = {
    title: snap.top10Title as string,
    valueLabel: (snap.top10ValueLabel as string | null) ?? null,
    targets: rawTargets.map((t, i) => ({ rank: i + 1, id: t.id, names: t.names, value: t.value ?? null })),
    log: answers.map((a) => ({
      playerId: a.playerId,
      nick: a.player.nick,
      text: a.text,
      matchedItem: a.matchedItem,
      valid: a.valid,
      challengedBy: a.challengedBy,
      order: a.order,
    })),
  }

  await prisma.game.update({
    where: { id: gameId },
    data: { phase: 'reveal', result: j({ ...result, top10Reveal }), endedAt: new Date() },
  })

  return result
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

// ─── Estatísticas da sala ──────────────────────────────────────────────────────

/**
 * Vitórias/partidas por jogador, derivadas direto das partidas encerradas no
 * Postgres — não é um contador separado, é sempre recalculado a partir do
 * histórico real de `Game`/`Assignment`/`result`. Fonte única de verdade.
 */
export async function getRoomStats(roomId: string): Promise<Record<string, { games: number; wins: number }>> {
  const games = await prisma.game.findMany({
    where: { roomId, endedAt: { not: null }, result: { not: Prisma.JsonNull } },
    include: { assignments: true },
  })

  const stats: Record<string, { games: number; wins: number }> = {}

  for (const game of games) {
    const result = game.result as { winner: string; winnerPlayerIds?: string[] } | null
    if (!result) continue

    for (const a of game.assignments) {
      if (a.isDealer) continue
      const entry = stats[a.playerId] ?? { games: 0, wins: 0 }
      entry.games += 1

      const won =
        result.winner === 'players'
          ? !!result.winnerPlayerIds?.includes(a.playerId)
          : (a.role === 'civilian' && result.winner === 'civilian') ||
            (a.role === 'impostor' && result.winner === 'impostor')
      if (won) entry.wins += 1

      stats[a.playerId] = entry
    }
  }

  return stats
}
