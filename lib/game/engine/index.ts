import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { getMode } from '../modes'
import { resolveWinRule, topVoted } from '../win-rules'
import { fuzzyMatch, type MatchTarget } from '../content/library/fuzzy-match'
import { drawCandidates, type WhoAmICharacter } from '../content/library/who-am-i'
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
  customQuestions?: string
  // hidden-name
  commonTerm?: string
  outlierTerm?: string
  // top10-duvido
  customItems?: string
  livesPerPlayer?: number
  listId?: string
  excludedCategories?: string[]
  // who-knows-you
  teamsCount?: number
  playersPerTeam?: number
  scoringMode?: string
  contentRating?: string
  /** word-hint: segundos por resposta na fase de perguntas (0 = sem limite). */
  answerTimeSec?: number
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

  // Ordem dos turnos: todos os não-dealers, embaralhados, repetidos N rodadas.
  // Modos com rotateTurnOrderPerRound (ex.: word-hint repaginado) giram quem
  // começa a cada rodada, em vez de repetir sempre a mesma ordem.
  const rounds = typeof config.rounds === 'number' && config.rounds >= 1 ? config.rounds : 3
  const singleRound = room.players
    .filter((p) => {
      const a = assignments.find((a) => a.playerId === p.id)
      return a && !a.isDealer
    })
    .map((p) => p.id)
    .sort(() => Math.random() - 0.5)
  const turnOrder = mode.rotateTurnOrderPerRound
    ? Array.from({ length: rounds }, (_, r) => {
        const offset = singleRound.length > 0 ? r % singleRound.length : 0
        return [...singleRound.slice(offset), ...singleRound.slice(0, offset)]
      }).flat()
    : Array.from({ length: rounds }, () => singleRound).flat()

  // Primeira fase real (pula 'setup' que é interno)
  const firstPhase = mode.phases.filter((p) => p !== 'setup')[0] ?? 'discussion'
  const votingExpiresAt = firstPhase === 'voting' ? Date.now() + 30_000 : undefined
  // word-hint: timer por turno na fase de perguntas (0/indefinido = sem limite).
  const turnExpiresAt =
    firstPhase === 'clueGiving' && typeof config.answerTimeSec === 'number' && config.answerTimeSec > 0
      ? Date.now() + config.answerTimeSec * 1000
      : undefined

  const game = await prisma.$transaction(async (tx) => {
    const g = await tx.game.create({
      data: {
        roomId: room.id,
        modeId: config.modeId,
        phase: firstPhase,
        configSnap: j({
          ...config, turnOrder,
          ...(votingExpiresAt ? { votingExpiresAt } : {}),
          ...(turnExpiresAt ? { turnExpiresAt } : {}),
          ...setupMeta,
        }),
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

  // word-hint repaginado: 1 pergunta coringa por rodada, todo mundo responde
  // (a resposta é o próprio Clue). Rodada atual = quantas voltas completas de
  // turnOrder já rolaram, igual ao cálculo de "de quem é a vez" acima.
  const clueRoundQuestions = (snap.roundQuestions as string[] | undefined) ?? null
  const clueUniquePlayerCount = new Set(turnOrder).size || 1
  const currentClueRoundIndex = Math.floor(game.clues.length / clueUniquePlayerCount)
  const currentClueQuestion = clueRoundQuestions ? (clueRoundQuestions[currentClueRoundIndex] ?? null) : null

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

  // who-knows-you: estado de times/rodadas — nunca vaza resposta antes da revelação.
  const teamMembers = (snap.teamMembers as Record<string, string[]> | undefined) ?? null
  const nickByPlayerId = new Map(game.room.players.map((p) => [p.id, p.nick]))
  const colorByPlayerId = new Map(game.room.players.map((p) => [p.id, p.color]))
  const teams = teamMembers
    ? Object.fromEntries(
        Object.entries(teamMembers).map(([teamId, memberIds]) => [
          teamId,
          memberIds.map((id) => ({ playerId: id, nick: nickByPlayerId.get(id) ?? '', color: colorByPlayerId.get(id) ?? '#999' })),
        ]),
      )
    : null

  const roundQuestions = (snap.roundQuestions as { id: string; type: string; text: string; targetByTeam?: Record<string, string> }[] | undefined) ?? null
  const currentRoundIndex = (snap.currentRoundIndex as number | undefined) ?? 0
  const currentQuestionRaw = roundQuestions?.[currentRoundIndex] ?? null
  const currentQuestion = currentQuestionRaw
    ? {
        id: currentQuestionRaw.id,
        type: currentQuestionRaw.type,
        text: currentQuestionRaw.text,
        targetByTeam: currentQuestionRaw.targetByTeam
          ? Object.fromEntries(
              Object.entries(currentQuestionRaw.targetByTeam).map(([teamId, pid]) => [teamId, nickByPlayerId.get(pid) ?? '']),
            )
          : null,
      }
    : null

  const pendingRoundAnswers = (snap.pendingRoundAnswers as Record<string, string> | undefined) ?? {}
  const revealOrder = (snap.revealOrder as string[] | null | undefined) ?? null
  const revealStep = (snap.revealStep as number | undefined) ?? 0
  const currentRoundResultRaw = snap.currentRoundResult as
    | { questionId: string; type: string; text: string; teamResults: { teamId: string; playerAnswers: { playerId: string; nick: string; value: string }[]; matchCount: number; pointsAwarded: number }[] }
    | null
    | undefined
  const currentRoundResult = currentRoundResultRaw
    ? {
        ...currentRoundResultRaw,
        teamResults: currentRoundResultRaw.teamResults.map((tr) => {
          const idx = revealOrder?.indexOf(tr.teamId) ?? -1
          const revealed = idx !== -1 && idx < revealStep
          return revealed
            ? tr
            : { teamId: tr.teamId, playerAnswers: null, matchCount: null, pointsAwarded: null }
        }),
      }
    : null

  return {
    id: game.id,
    phase: game.phase,
    modeId: game.modeId,
    // O tema/categoria é público (precisa ser, senão ninguém sabe o que responder) —
    // só os 10 itens da lista (top10Targets) são segredo e nunca saem daqui.
    top10Title: (snap.top10Title as string | undefined) ?? null,
    currentClueQuestion,
    clueRoundQuestions: clueRoundQuestions,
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
    turnExpiresAt: (snap.turnExpiresAt as number | undefined) ?? null,
    answerTimeSec: (snap.answerTimeSec as number | undefined) ?? null,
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
    // who-knows-you
    teams,
    teamScores: (snap.teamScores as Record<string, number> | undefined) ?? null,
    currentRound: teamMembers ? currentRoundIndex + 1 : null,
    roundCount: (snap.roundCount as number | undefined) ?? null,
    currentQuestion,
    answeredPlayerIds: Object.keys(pendingRoundAnswers),
    revealOrder,
    revealStep,
    currentRoundResult,
    roundHistory: (snap.roundHistory as unknown[] | undefined) ?? null,
    departedPlayerIds: (snap.departedPlayerIds as string[] | undefined) ?? [],
  }
}

// ─── Jogador saiu no meio da partida ──────────────────────────────────────────

/**
 * Reconcilia as estruturas de turno/rodada quando um jogador sai durante uma
 * partida em andamento. Sem isso, o turno/rodada fica esperando pra sempre por
 * alguém que nunca mais vai agir (o jogador foi removido do banco).
 *
 * CRÍTICO: precisa rodar ANTES de deletar o Player (cascade apaga Assignment/
 * Clue/Answer do jogador — se rodar depois, `game.clues.length` já viria
 * errado e a matemática de índice do turno quebraria).
 */
export async function handlePlayerLeftGame(gameId: string, departedPlayerId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId }, include: { clues: true } })
  if (!game || game.endedAt) return

  const snap = game.configSnap as Record<string, unknown>

  // word-hint / hidden-name: turno de dicas
  if (game.phase === 'clueGiving') {
    const turnOrder = (snap.turnOrder as string[] | undefined) ?? []
    if (!turnOrder.includes(departedPlayerId)) return

    const currentIndex = game.clues.length
    const prefix = turnOrder.slice(0, currentIndex)
    const suffix = turnOrder.slice(currentIndex).filter((id) => id !== departedPlayerId)
    const newTurnOrder = [...prefix, ...suffix]

    // word-hint: reinicia o timer, já que quem estava na vez pode ter mudado.
    const answerTimeSec = snap.answerTimeSec as number | undefined
    const turnExpiresAt =
      typeof answerTimeSec === 'number' && answerTimeSec > 0 ? Date.now() + answerTimeSec * 1000 : undefined

    if (currentIndex >= newTurnOrder.length) {
      await prisma.game.update({
        where: { id: gameId },
        data: { phase: 'discussion', configSnap: j({ ...snap, turnOrder: newTurnOrder }) },
      })
    } else {
      await prisma.game.update({
        where: { id: gameId },
        data: { configSnap: j({ ...snap, turnOrder: newTurnOrder, ...(turnExpiresAt ? { turnExpiresAt } : {}) }) },
      })
    }
    return
  }

  // word-hint: o impostor saiu bem na hora do próprio palpite — ninguém mais
  // pode responder por ele, então revela direto (conta como palpite não dado).
  if (game.phase === 'impostorGuess') {
    const assignments = await prisma.assignment.findMany({ where: { gameId } })
    const impostorAssignment = assignments.find((a) => a.role === 'impostor')
    if (impostorAssignment?.playerId === departedPlayerId) {
      await revealGame(gameId)
    }
    return
  }

  // top10-duvido: turno de respostas — trata quem saiu como eliminado (0 vidas)
  if (game.phase === 'answering') {
    const lives = { ...((snap.livesByPlayer as Record<string, number> | undefined) ?? {}) }
    if (!(departedPlayerId in lives)) return
    lives[departedPlayerId] = 0

    const turnOrder = (snap.answerTurnOrder as string[] | undefined) ?? []
    const livingCount = turnOrder.filter((id) => (lives[id] ?? 0) > 0).length

    let currentTurn = (snap.currentTurnPlayerId as string | null | undefined) ?? null
    if (currentTurn === departedPlayerId) {
      currentTurn = nextLivingTurnPlayer(turnOrder, departedPlayerId, lives)
    }

    if (livingCount <= 1) {
      await prisma.game.update({
        where: { id: gameId },
        data: { configSnap: j({ ...snap, livesByPlayer: lives, pendingAnswer: null }) },
      })
      await resolveTop10Reveal(gameId)
      return
    }

    await prisma.game.update({
      where: { id: gameId },
      data: { configSnap: j({ ...snap, livesByPlayer: lives, currentTurnPlayerId: currentTurn }) },
    })
    return
  }

  // who-knows-you: rodada em time — exclui quem saiu do "todo mundo respondeu"
  // e do cálculo de match/pontos (o time é avaliado só por quem ainda está na sala)
  if (game.phase === 'teamAnswering') {
    const teamMembers = (snap.teamMembers as Record<string, string[]> | undefined) ?? null
    if (!teamMembers) return
    const allPlayerIds = Object.values(teamMembers).flat()
    if (!allPlayerIds.includes(departedPlayerId)) return

    const departed = new Set([...((snap.departedPlayerIds as string[] | undefined) ?? []), departedPlayerId])
    const pending = (snap.pendingRoundAnswers as Record<string, string> | undefined) ?? {}
    const activePlayerIds = allPlayerIds.filter((id) => !departed.has(id))
    const roundComplete = activePlayerIds.every((id) => pending[id] !== undefined)

    if (!roundComplete) {
      await prisma.game.update({
        where: { id: gameId },
        data: { configSnap: j({ ...snap, departedPlayerIds: [...departed] }) },
      })
      return
    }

    const roundQuestions = (snap.roundQuestions as { id: string; type: string; text: string }[] | undefined) ?? []
    const currentRoundIndex = (snap.currentRoundIndex as number | undefined) ?? 0
    const question = roundQuestions[currentRoundIndex]
    if (!question) return

    const nextSnap = await closeWhoKnowsRound(snap, teamMembers, question, pending, departed)
    await prisma.game.update({
      where: { id: gameId },
      data: { phase: 'roundReveal', configSnap: j(nextSnap) },
    })
    return
  }

  // who-am-i: distribuição de personagens — evita travar pra sempre esperando
  // alguém que já saiu.
  if (game.phase === 'characterAssign') {
    const assignMethod = snap.assignMethod as string | undefined

    if (assignMethod === 'write') {
      const writerOf = { ...((snap.writerOf as Record<string, string> | undefined) ?? {}) }
      const involved = departedPlayerId in writerOf || Object.values(writerOf).includes(departedPlayerId)
      if (!involved) return

      // Alguém tinha departedPlayerId como escritor — preenche com um
      // personagem aleatório da biblioteca pra não travar o alvo pra sempre.
      const targetIdOfDeparted = Object.keys(writerOf).find((t) => writerOf[t] === departedPlayerId)
      if (targetIdOfDeparted) {
        const targetAssignment = await prisma.assignment.findUnique({
          where: { gameId_playerId: { gameId, playerId: targetIdOfDeparted } },
        })
        const already = targetAssignment ? !!(targetAssignment.secret as Record<string, unknown>).character : true
        if (!already) {
          const fallback = drawCandidates(1)[0]
          await prisma.assignment.update({
            where: { gameId_playerId: { gameId, playerId: targetIdOfDeparted } },
            data: { secret: j({ character: fallback.name, image: fallback.image }) },
          })
        }
      }
      // O que o próprio departedPlayerId ia receber não importa mais.
      delete writerOf[departedPlayerId]

      const allAssignments = await prisma.assignment.findMany({ where: { gameId } })
      const remaining = allAssignments.filter((a) => a.playerId !== departedPlayerId)
      const allDone = remaining.length > 0 && remaining.every((a) => (a.secret as Record<string, unknown>).character)
      await prisma.game.update({
        where: { id: gameId },
        data: { phase: allDone ? 'discussion' : game.phase, configSnap: j({ ...snap, writerOf }) },
      })
      return
    }

    if (assignMethod === 'vote') {
      const assignQueue = (snap.assignQueue as string[] | undefined) ?? []
      if (!assignQueue.includes(departedPlayerId)) {
        // Não estava mais na fila (já tinha personagem) — só limpa o voto pendente dele, se houver.
        const pendingVotes = { ...((snap.pendingVotes as Record<string, number> | undefined) ?? {}) }
        if (departedPlayerId in pendingVotes) {
          delete pendingVotes[departedPlayerId]
          await prisma.game.update({ where: { id: gameId }, data: { configSnap: j({ ...snap, pendingVotes }) } })
        }
        return
      }

      const usedCharacters = (snap.usedCharacters as string[] | undefined) ?? []
      const wasCurrentTarget = assignQueue[0] === departedPlayerId
      const newQueue = assignQueue.filter((id) => id !== departedPlayerId)

      if (wasCurrentTarget) {
        // O alvo da vez saiu — descarta os votos dessa rodada e pula pro próximo.
        if (newQueue.length === 0) {
          await prisma.game.update({
            where: { id: gameId },
            data: { phase: 'discussion', configSnap: j({ ...snap, assignQueue: newQueue, pendingVotes: {} }) },
          })
          return
        }
        const nextCandidates = drawCandidates(3, usedCharacters)
        await prisma.game.update({
          where: { id: gameId },
          data: {
            configSnap: j({
              ...snap,
              assignQueue: newQueue,
              candidateOptions: nextCandidates,
              usedCharacters: [...usedCharacters, ...nextCandidates.map((c) => c.name)],
              pendingVotes: {},
            }),
          },
        })
        return
      }

      // Não era o alvo — só remove da fila (ele não recebe mais personagem) e
      // do voto pendente; se com isso os elegíveis restantes já votaram todos,
      // apura a rodada na hora.
      const pendingVotes = { ...((snap.pendingVotes as Record<string, number> | undefined) ?? {}) }
      delete pendingVotes[departedPlayerId]

      const totalPlayers = await prisma.assignment.count({ where: { gameId } })
      const eligibleVoters = totalPlayers - 1 - 1 // total menos quem saiu menos o alvo atual
      if (Object.keys(pendingVotes).length < eligibleVoters || eligibleVoters <= 0) {
        await prisma.game.update({
          where: { id: gameId },
          data: { configSnap: j({ ...snap, assignQueue: newQueue, pendingVotes }) },
        })
        return
      }

      const candidateOptions = (snap.candidateOptions as WhoAmICharacter[]) ?? []
      const tally = new Map<number, number>()
      for (const idx of Object.values(pendingVotes)) tally.set(idx, (tally.get(idx) ?? 0) + 1)
      const maxVotes = Math.max(...tally.values())
      const winners = [...tally.entries()].filter(([, count]) => count === maxVotes).map(([idx]) => idx)
      const winningIndex = winners[Math.floor(Math.random() * winners.length)]
      const winningCharacter = candidateOptions[winningIndex]
      const currentTargetId = newQueue[0]

      await prisma.assignment.update({
        where: { gameId_playerId: { gameId, playerId: currentTargetId } },
        data: { secret: j({ character: winningCharacter.name, image: winningCharacter.image }) },
      })

      const nextQueue = newQueue.slice(1)
      if (nextQueue.length === 0) {
        await prisma.game.update({
          where: { id: gameId },
          data: { phase: 'discussion', configSnap: j({ ...snap, assignQueue: nextQueue, pendingVotes: {} }) },
        })
        return
      }
      const nextCandidates = drawCandidates(3, usedCharacters)
      await prisma.game.update({
        where: { id: gameId },
        data: {
          configSnap: j({
            ...snap,
            assignQueue: nextQueue,
            candidateOptions: nextCandidates,
            usedCharacters: [...usedCharacters, ...nextCandidates.map((c) => c.name)],
            pendingVotes: {},
          }),
        },
      })
      return
    }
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

  // word-hint: reinicia o timer do próximo turno.
  const answerTimeSec = snap.answerTimeSec as number | undefined
  if (typeof answerTimeSec === 'number' && answerTimeSec > 0) {
    await prisma.game.update({
      where: { id: gameId },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() + answerTimeSec * 1000 }) },
    })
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

  // who-am-i: sem votação — discussion vai direto pro reveal, com apuração
  // própria (mode.resolveOutcome), não a genérica de impostor.
  if (game.modeId === 'who-am-i' && game.phase === 'discussion') {
    await resolveWhoAmIReveal(gameId)
    return 'reveal'
  }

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
    return await revealGame(gameId)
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

  // word-hint: reinicia o timer do próximo turno.
  const answerTimeSec = snap.answerTimeSec as number | undefined
  if (typeof answerTimeSec === 'number' && answerTimeSec > 0) {
    await prisma.game.update({
      where: { id: gameId },
      data: { configSnap: j({ ...snap, turnExpiresAt: Date.now() + answerTimeSec * 1000 }) },
    })
  }

  return { phaseChanged: null }
}

// ─── Voto ─────────────────────────────────────────────────────────────────────

export async function submitVote(gameId: string, voterId: string, targetId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'voting') throw new Error('Não é fase de votação')

  if (voterId === targetId) throw new Error('Você não pode votar em si mesmo')

  // Nunca confiar que voterId/targetId realmente participam DESTE jogo — sem
  // isso, qualquer jogador logado (de qualquer sala) podia votar direto via
  // API num gameId alheio e manipular quem é eliminado.
  const [voterAssignment, targetAssignment] = await Promise.all([
    prisma.assignment.findUnique({ where: { gameId_playerId: { gameId, playerId: voterId } } }),
    prisma.assignment.findUnique({ where: { gameId_playerId: { gameId, playerId: targetId } } }),
  ])
  if (!voterAssignment || voterAssignment.isDealer) throw new Error('Você não pode votar nesta partida')
  if (!targetAssignment || targetAssignment.isDealer) throw new Error('Alvo de voto inválido')

  // Upsert em vez de deleteMany+create: evita erro de corrida num duplo-clique
  // (duas requisições concorrentes disputando a constraint única).
  await prisma.vote.upsert({
    where: { gameId_voterId_phase: { gameId, voterId, phase: game.phase } },
    update: { targetId },
    create: { gameId, voterId, targetId, phase: game.phase },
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
    // A lista só tem 1 unidade de cada item — se outra resposta válida já
    // reivindicou esse mesmo item antes (mesmo com grafia diferente, ex.:
    // "Aurora" vs "Bela Adormecida"), essa aqui é repetida e inválida, igual
    // repetir o texto literal. Não importa se a reivindicação anterior já foi
    // duvidada ou não — não vaza nada (valid/matchedItem continuam ocultos até
    // alguém duvidar desta resposta específica).
    const alreadyClaimed = await prisma.answer.findFirst({
      where: { gameId, matchedItem, valid: true },
    })
    if (alreadyClaimed) valid = false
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

// ─── who-knows-you: resposta em time + revelação encenada ────────────────────

function rotateArray<T>(arr: T[], startIndex: number): T[] {
  const n = arr.length
  if (n === 0) return arr
  const s = ((startIndex % n) + n) % n
  return [...arr.slice(s), ...arr.slice(0, s)]
}

function computeMatchCount(type: string, values: string[]): number {
  if (values.length === 0) return 0
  if (type === 'player') {
    const counts = new Map<string, number>()
    for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
    return Math.max(...counts.values())
  }
  // free / freeAboutMember: agrupa por fuzzy match par-a-par (union-find)
  const n = values.length
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])))
  const union = (a: number, b: number) => {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent[ra] = rb
  }
  for (let i = 0; i < n; i++) {
    for (let k = i + 1; k < n; k++) {
      const matched = fuzzyMatch(values[i], [{ id: 'x', names: [values[k]] }])
      if (matched) union(i, k)
    }
  }
  const groupSizes = new Map<number, number>()
  for (let i = 0; i < n; i++) {
    const r = find(i)
    groupSizes.set(r, (groupSizes.get(r) ?? 0) + 1)
  }
  return Math.max(...groupSizes.values())
}

function pointsFor(scoringMode: string, matchCount: number, teamSize: number): number {
  if (scoringMode === 'melhores-amigos') return matchCount === teamSize ? 10 : 0
  if (matchCount === teamSize) return 10
  if (matchCount >= 2) return 5
  return 0
}

/**
 * Fecha a rodada corrente: calcula match/pontos por time, mas mantém oculto
 * até a revelação (host revela time a time). Jogadores em `departed` são
 * excluídos do cálculo — sua ausência não trava a rodada nem conta contra
 * o time (o time é avaliado só pelos membros que ainda estão na sala).
 */
async function closeWhoKnowsRound(
  snap: Record<string, unknown>,
  teamMembers: Record<string, string[]>,
  question: { id: string; type: string; text: string },
  pending: Record<string, string>,
  departed: Set<string>,
) {
  const activePlayerIds = Object.values(teamMembers).flat().filter((id) => !departed.has(id))
  const playerRows = await prisma.player.findMany({
    where: { id: { in: activePlayerIds } },
    select: { id: true, nick: true },
  })
  const nickById = new Map(playerRows.map((p) => [p.id, p.nick]))
  const scoringMode = (snap.scoringMode as string) ?? 'mamao'

  const teamResults = Object.entries(teamMembers).map(([tId, members]) => {
    const activeMembers = members.filter((id) => !departed.has(id))
    const values = activeMembers.map((id) => pending[id]).filter((v): v is string => v !== undefined)
    const matchCount = computeMatchCount(question.type, values)
    const pointsAwarded = activeMembers.length > 0 ? pointsFor(scoringMode, matchCount, activeMembers.length) : 0
    return {
      teamId: tId,
      playerAnswers: activeMembers.map((id) => ({ playerId: id, nick: nickById.get(id) ?? '', value: pending[id] ?? '' })),
      matchCount,
      pointsAwarded,
    }
  })

  const teamIds = Object.keys(teamMembers)
  const revealStartIndex = (snap.revealStartIndex as number) ?? 0
  const revealOrder = rotateArray(teamIds, revealStartIndex)

  return {
    ...snap,
    pendingRoundAnswers: {},
    departedPlayerIds: [...departed],
    currentRoundResult: { questionId: question.id, type: question.type, text: question.text, teamResults },
    revealOrder,
    revealStep: 0,
  }
}

export async function submitTeamAnswer(gameId: string, playerId: string, value: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'teamAnswering') throw new Error('Não é fase de respostas')

  const snap = game.configSnap as Record<string, unknown>
  const teamMembers = (snap.teamMembers as Record<string, string[]>) ?? {}
  const roundQuestions = (snap.roundQuestions as { id: string; type: string; text: string; targetByTeam?: Record<string, string> }[]) ?? []
  const currentRoundIndex = (snap.currentRoundIndex as number) ?? 0
  const question = roundQuestions[currentRoundIndex]
  if (!question) throw new Error('Rodada inválida')

  const assignment = await prisma.assignment.findUnique({
    where: { gameId_playerId: { gameId, playerId } },
  })
  if (!assignment) throw new Error('Jogador não participa deste jogo')
  const teamId = (assignment.secret as Record<string, unknown>).teamId as string
  const myTeam = teamMembers[teamId] ?? []

  const pending = { ...((snap.pendingRoundAnswers as Record<string, string>) ?? {}) }
  if (pending[playerId] !== undefined) throw new Error('Você já respondeu esta rodada')

  let cleanValue: string
  if (question.type === 'player') {
    if (!myTeam.includes(value)) throw new Error('Escolha um colega do seu time')
    if (value === playerId) throw new Error('Você não pode escolher a si mesmo')
    cleanValue = value
  } else {
    cleanValue = value.trim()
    if (!cleanValue) throw new Error('A resposta não pode ser vazia')
  }

  pending[playerId] = cleanValue

  const departed = new Set((snap.departedPlayerIds as string[] | undefined) ?? [])
  const activePlayerIds = Object.values(teamMembers).flat().filter((id) => !departed.has(id))
  const roundComplete = activePlayerIds.every((id) => pending[id] !== undefined)

  if (!roundComplete) {
    await prisma.game.update({
      where: { id: gameId },
      data: { configSnap: j({ ...snap, pendingRoundAnswers: pending }) },
    })
    return { phaseChanged: null }
  }

  const nextSnap = await closeWhoKnowsRound(snap, teamMembers, question, pending, departed)
  await prisma.game.update({
    where: { id: gameId },
    data: { phase: 'roundReveal', configSnap: j(nextSnap) },
  })

  return { phaseChanged: 'roundReveal' as const }
}

export async function advanceReveal(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode revelar')
  if (game.phase !== 'roundReveal') throw new Error('Não é fase de revelação')

  const snap = game.configSnap as Record<string, unknown>
  const teamsCount = (snap.teamsCount as number) ?? 2
  const revealStep = (snap.revealStep as number) ?? 0

  if (revealStep < teamsCount) {
    await prisma.game.update({
      where: { id: gameId },
      data: { configSnap: j({ ...snap, revealStep: revealStep + 1 }) },
    })
    return { phaseChanged: null }
  }

  // Todos os times desta rodada já revelados: fecha a rodada e soma o placar.
  const currentRoundResult = snap.currentRoundResult as {
    questionId: string
    type: string
    text: string
    teamResults: { teamId: string; matchCount: number; pointsAwarded: number }[]
  }
  const teamScores = { ...((snap.teamScores as Record<string, number>) ?? {}) }
  for (const tr of currentRoundResult.teamResults) {
    teamScores[tr.teamId] = (teamScores[tr.teamId] ?? 0) + tr.pointsAwarded
  }

  const roundHistory = [...((snap.roundHistory as unknown[]) ?? []), currentRoundResult]
  const currentRoundIndex = ((snap.currentRoundIndex as number) ?? 0) + 1
  const revealStartIndex = (((snap.revealStartIndex as number) ?? 0) + 1) % teamsCount
  const roundCount = (snap.roundCount as number) ?? 0

  const nextSnap = {
    ...snap,
    teamScores,
    roundHistory,
    currentRoundIndex,
    revealStartIndex,
    currentRoundResult: null,
    revealOrder: null,
    revealStep: 0,
  }

  if (currentRoundIndex >= roundCount) {
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: j(nextSnap) } })
    await resolveWhoKnowsYouReveal(gameId)
    return { phaseChanged: 'reveal' as const }
  }

  await prisma.game.update({
    where: { id: gameId },
    data: { phase: 'teamAnswering', configSnap: j(nextSnap) },
  })
  return { phaseChanged: 'teamAnswering' as const }
}

async function resolveWhoKnowsYouReveal(gameId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId }, include: { assignments: true } })
  if (!game) throw new Error('Jogo não encontrado')

  const snap = game.configSnap as Record<string, unknown>
  const mode = getMode(game.modeId)
  const result = mode.resolveOutcome({
    assignments: game.assignments.map((a) => ({
      playerId: a.playerId,
      role: a.role as 'civilian' | 'impostor' | 'player',
      isDealer: a.isDealer,
      secret: a.secret as Record<string, unknown>,
    })),
    votes: [],
    winRuleId: 'IMPOSTOR_VOTED_LOSES', // não usado por este modo
    config: snap,
  })

  await prisma.game.update({
    where: { id: gameId },
    data: { phase: 'reveal', result: j(result), endedAt: new Date() },
  })

  return result
}

// ─── Quem Sou Eu ──────────────────────────────────────────────────────────────

/**
 * Método "jogadores escrevem": writerId escreve o personagem de quem lhe
 * coube no ciclo sorteado no setup(). Quando todo mundo tiver personagem,
 * avança pra discussion.
 */
export async function submitCharacterWrite(gameId: string, writerId: string, character: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'characterAssign') throw new Error('Não é fase de distribuição')

  const snap = game.configSnap as Record<string, unknown>
  const writerOf = (snap.writerOf as Record<string, string>) ?? {}
  const targetId = Object.keys(writerOf).find((target) => writerOf[target] === writerId)
  if (!targetId) throw new Error('Você não tem ninguém pra escrever agora')

  const targetAssignment = await prisma.assignment.findUnique({
    where: { gameId_playerId: { gameId, playerId: targetId } },
  })
  if (!targetAssignment) throw new Error('Jogador alvo não encontrado')
  if ((targetAssignment.secret as Record<string, unknown>).character) {
    throw new Error('Esse personagem já foi escrito')
  }

  const text = character.trim()
  if (!text) throw new Error('Escreva um personagem')

  await prisma.assignment.update({
    where: { gameId_playerId: { gameId, playerId: targetId } },
    data: { secret: j({ character: text, image: null }) },
  })

  const allAssignments = await prisma.assignment.findMany({ where: { gameId } })
  const allDone = allAssignments.every((a) => (a.secret as Record<string, unknown>).character)
  if (allDone) {
    await prisma.game.update({ where: { id: gameId }, data: { phase: 'discussion' } })
    return { phaseChanged: 'discussion' as const }
  }
  return { phaseChanged: null }
}

/**
 * Método "sistema + votação": todos exceto o alvo da vez (assignQueue[0])
 * votam numa das 3 opções sugeridas. Empate é resolvido por sorteio. Quando
 * a fila esvazia, avança pra discussion.
 */
export async function submitCharacterVote(gameId: string, voterId: string, candidateIndex: number) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.phase !== 'characterAssign') throw new Error('Não é fase de distribuição')

  // Sem isso, alguém de fora do jogo podia injetar um voto usando um
  // playerId qualquer, contando pra eligibleVoters e forçando a resolução.
  const voterAssignment = await prisma.assignment.findUnique({
    where: { gameId_playerId: { gameId, playerId: voterId } },
  })
  if (!voterAssignment) throw new Error('Você não participa desta partida')

  const snap = game.configSnap as Record<string, unknown>
  const assignQueue = (snap.assignQueue as string[]) ?? []
  const targetId = assignQueue[0]
  if (!targetId) throw new Error('Distribuição já concluída')
  if (voterId === targetId) throw new Error('Você não pode votar no seu próprio personagem')

  const candidateOptions = (snap.candidateOptions as WhoAmICharacter[]) ?? []
  if (candidateIndex < 0 || candidateIndex >= candidateOptions.length) throw new Error('Opção inválida')

  const pendingVotes = { ...((snap.pendingVotes as Record<string, number>) ?? {}), [voterId]: candidateIndex }

  const totalPlayers = await prisma.assignment.count({ where: { gameId } })
  const eligibleVoters = totalPlayers - 1
  if (Object.keys(pendingVotes).length < eligibleVoters) {
    await prisma.game.update({ where: { id: gameId }, data: { configSnap: j({ ...snap, pendingVotes }) } })
    return { phaseChanged: null }
  }

  const tally = new Map<number, number>()
  for (const idx of Object.values(pendingVotes)) tally.set(idx, (tally.get(idx) ?? 0) + 1)
  const maxVotes = Math.max(...tally.values())
  const winners = [...tally.entries()].filter(([, count]) => count === maxVotes).map(([idx]) => idx)
  const winningIndex = winners[Math.floor(Math.random() * winners.length)]
  const winningCharacter = candidateOptions[winningIndex]

  await prisma.assignment.update({
    where: { gameId_playerId: { gameId, playerId: targetId } },
    data: { secret: j({ character: winningCharacter.name, image: winningCharacter.image }) },
  })

  const usedCharacters = (snap.usedCharacters as string[]) ?? []
  const nextQueue = assignQueue.slice(1)

  if (nextQueue.length === 0) {
    await prisma.game.update({
      where: { id: gameId },
      data: { phase: 'discussion', configSnap: j({ ...snap, assignQueue: nextQueue, pendingVotes: {} }) },
    })
    return { phaseChanged: 'discussion' as const }
  }

  const nextCandidates = drawCandidates(3, usedCharacters)
  await prisma.game.update({
    where: { id: gameId },
    data: {
      configSnap: j({
        ...snap,
        assignQueue: nextQueue,
        candidateOptions: nextCandidates,
        usedCharacters: [...usedCharacters, ...nextCandidates.map((c) => c.name)],
        pendingVotes: {},
      }),
    },
  })
  return { phaseChanged: null }
}

/** Estado da distribuição de personagens, com visibilidade correta por jogador
 * (nunca revela candidatos pro próprio alvo, nem o mapa completo de quem
 * escreve pra quem). */
export async function getWhoAmIState(gameId: string, playerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { include: { players: { select: { id: true, nick: true } } } } },
  })
  if (!game) throw new Error('Jogo não encontrado')

  const snap = game.configSnap as Record<string, unknown>
  const nickOf = new Map(game.room.players.map((p) => [p.id, p.nick]))
  const assignMethod = (snap.assignMethod as string) ?? 'vote'

  if (assignMethod === 'write') {
    const writerOf = (snap.writerOf as Record<string, string>) ?? {}
    const myTargetId = Object.keys(writerOf).find((target) => writerOf[target] === playerId) ?? null
    let myWriteTarget: { playerId: string; nick: string } | null = null
    if (myTargetId) {
      const targetAssignment = await prisma.assignment.findUnique({
        where: { gameId_playerId: { gameId, playerId: myTargetId } },
      })
      const already = targetAssignment ? !!(targetAssignment.secret as Record<string, unknown>).character : true
      if (!already) myWriteTarget = { playerId: myTargetId, nick: nickOf.get(myTargetId) ?? '' }
    }
    const allAssignments = await prisma.assignment.findMany({ where: { gameId } })
    const pendingWriterCount = allAssignments.filter((a) => !(a.secret as Record<string, unknown>).character).length
    return {
      assignMethod: 'write' as const,
      myWriteTarget,
      pendingWriterCount,
      totalToAssign: allAssignments.length,
    }
  }

  const assignQueue = (snap.assignQueue as string[]) ?? []
  const targetId = assignQueue[0] ?? null
  const isCurrentTarget = targetId === playerId
  const candidateOptions = (snap.candidateOptions as WhoAmICharacter[]) ?? []
  const pendingVotes = (snap.pendingVotes as Record<string, number>) ?? {}
  return {
    assignMethod: 'vote' as const,
    isCurrentTarget,
    currentTargetNick: targetId ? nickOf.get(targetId) ?? '' : null,
    candidateOptions: isCurrentTarget || !targetId ? null : candidateOptions,
    alreadyVoted: !!pendingVotes[playerId],
    votedCount: Object.keys(pendingVotes).length,
    totalVoters: Math.max(0, (await prisma.assignment.count({ where: { gameId } })) - 1),
  }
}

/** Personagens já atribuídos aos OUTROS jogadores — nunca inclui o do próprio
 * chamador (ver §5 do CLAUDE.md: cada um só vê o segredo dos outros aqui,
 * nunca o próprio). */
export async function getOthersCharacters(gameId: string, playerId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const snap = game.configSnap as Record<string, unknown>
  const guesses = (snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}

  const assignments = await prisma.assignment.findMany({
    where: { gameId, playerId: { not: playerId } },
    include: { player: { select: { nick: true, color: true } } },
  })
  return assignments
    .map((a) => {
      const secret = a.secret as Record<string, unknown>
      return {
        playerId: a.playerId,
        nick: a.player.nick,
        color: a.player.color,
        character: secret.character as string | null,
        image: (secret.image as string | null | undefined) ?? null,
        solved: !!guesses[a.playerId]?.solved,
      }
    })
    .filter((a): a is { playerId: string; nick: string; color: string; character: string; image: string | null; solved: boolean } => !!a.character)
}

// ─── Palpite "Acho que sei!" (who-am-i) ───────────────────────────────────────

interface WhoAmIGuessRecord { attempts: number; solved: boolean; solvedOrder: number | null }

export async function submitCharacterGuess(gameId: string, playerId: string, guess: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.modeId !== 'who-am-i') throw new Error('Modo não suporta palpite')
  if (game.phase !== 'discussion') throw new Error('Não é hora de palpitar')

  const assignment = await prisma.assignment.findUnique({
    where: { gameId_playerId: { gameId, playerId } },
  })
  const character = assignment ? ((assignment.secret as Record<string, unknown>).character as string | null) : null
  if (!character) throw new Error('Seu personagem ainda não foi definido')

  const snap = game.configSnap as Record<string, unknown>
  const guesses = { ...(snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) }
  const mine: WhoAmIGuessRecord = guesses[playerId] ?? { attempts: 0, solved: false, solvedOrder: null }

  if (mine.solved) return { correct: true, alreadySolved: true }

  const target: MatchTarget = { id: character, names: [character] }
  const matched = fuzzyMatch(guess, [target])
  const correct = matched === character

  mine.attempts += 1
  if (correct) {
    const solvedCountSoFar = Object.values(guesses).filter((g) => g.solved).length
    mine.solved = true
    mine.solvedOrder = solvedCountSoFar + 1
  }
  guesses[playerId] = mine

  await prisma.game.update({
    where: { id: gameId },
    data: { configSnap: j({ ...snap, guesses }) },
  })

  return { correct, alreadySolved: false, attempts: mine.attempts }
}

export async function getGuessStatus(gameId: string, playerId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const snap = game.configSnap as Record<string, unknown>
  const guesses = (snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}
  const mine = guesses[playerId] ?? { attempts: 0, solved: false, solvedOrder: null }
  const solvedCount = Object.values(guesses).filter((g) => g.solved).length
  return { ...mine, solvedCount }
}

async function resolveWhoAmIReveal(gameId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { assignments: { include: { player: { select: { nick: true, color: true } } } }, notes: true },
  })
  if (!game) throw new Error('Jogo não encontrado')

  const mode = getMode(game.modeId)
  const result = mode.resolveOutcome({
    assignments: game.assignments.map((a) => ({
      playerId: a.playerId,
      role: a.role as 'civilian' | 'impostor' | 'player',
      isDealer: a.isDealer,
      secret: a.secret as Record<string, unknown>,
    })),
    votes: [],
    winRuleId: 'IMPOSTOR_VOTED_LOSES', // não usado por este modo
    config: game.configSnap as Record<string, unknown>,
  })

  const noteByPlayer = new Map(game.notes.map((n) => [n.playerId, n.text]))
  const snap = game.configSnap as Record<string, unknown>
  const guesses = (snap.guesses as Record<string, WhoAmIGuessRecord> | undefined) ?? {}
  const characters = game.assignments.map((a) => {
    const secret = a.secret as Record<string, unknown>
    const guess = guesses[a.playerId]
    return {
      playerId: a.playerId,
      nick: a.player.nick,
      color: a.player.color,
      character: secret.character as string | null,
      image: (secret.image as string | null | undefined) ?? null,
      note: noteByPlayer.get(a.playerId) ?? '',
      solved: guess?.solved ?? false,
      solvedOrder: guess?.solvedOrder ?? null,
    }
  })

  await prisma.game.update({
    where: { id: gameId },
    data: { phase: 'reveal', result: j({ ...result, characters }), endedAt: new Date() },
  })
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

// Regra D (revota): quantas vezes tenta desempatar antes de aplicar o
// desfecho padrão ("empate após revoto — impostor vence", ver win-rules).
// Sem esse teto, um grupo empatando sempre ficaria preso votando pra sempre.
const MAX_REVOTES = 2

async function revealGame(gameId: string): Promise<'reveal' | 'voting'> {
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

  // Regra D "revota": empate real reabre a votação em vez de resolver na
  // hora, até um teto de tentativas — depois disso cai no desfecho padrão
  // (empate final, impostor vence).
  if (winRule === 'TIE_REVOTE') {
    const votes = game.votes.map((v) => ({ voterId: v.voterId, targetId: v.targetId }))
    const eliminated = topVoted(votes)
    const revoteCount = (snap.revoteCount as number | undefined) ?? 0
    if (eliminated === null && revoteCount < MAX_REVOTES) {
      await prisma.$transaction([
        prisma.vote.deleteMany({ where: { gameId, phase: game.phase } }),
        prisma.game.update({
          where: { id: gameId },
          data: {
            phase: 'voting',
            configSnap: j({ ...snap, revoteCount: revoteCount + 1, votingExpiresAt: Date.now() + 30_000 }),
          },
        }),
      ])
      return 'voting'
    }
  }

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

  return 'reveal'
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
    const result = game.result as { winner: string; winnerPlayerIds?: string[]; winnerTeamId?: string | null } | null
    if (!result) continue

    for (const a of game.assignments) {
      if (a.isDealer) continue
      const entry = stats[a.playerId] ?? { games: 0, wins: 0 }
      entry.games += 1

      const secret = a.secret as Record<string, unknown> | null
      const won =
        result.winner === 'players'
          ? !!result.winnerPlayerIds?.includes(a.playerId)
          : result.winner === 'team'
          ? !!result.winnerTeamId && secret?.teamId === result.winnerTeamId
          : (a.role === 'civilian' && result.winner === 'civilian') ||
            (a.role === 'impostor' && result.winner === 'impostor')
      if (won) entry.wins += 1

      stats[a.playerId] = entry
    }
  }

  return stats
}
