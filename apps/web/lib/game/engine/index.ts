import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { getMode } from '../modes'
import { resolveWinRule, topVoted } from '../win-rules'
import type { SetupContext, WinRuleId, ContentSourceType, RoleAssignment, ModeRuntimeHelpers } from '../types'

const j = (v: unknown) => v as unknown as Prisma.InputJsonValue

/**
 * Fábrica dos helpers injetados em toda chamada de `actions`/`onPlayerLeft`
 * de um modo (ver ADR-004). É o único lugar que toca `prisma` pra essas
 * operações genéricas (configSnap, Assignment, encerramento) — arquivos de
 * modo nunca fazem isso direto, só através daqui.
 */
type PrismaClientOrTx = typeof prisma | Prisma.TransactionClient

function buildRuntimeHelpers(gameId: string, snap: Record<string, unknown>, client: PrismaClientOrTx = prisma): ModeRuntimeHelpers {
  // IMPORTANTE: todo acesso ao Game aqui dentro tem que usar `client`, nunca
  // o `prisma` global direto. Quando `client` é o `tx` de uma transação com
  // lock (SELECT ... FOR UPDATE no Game, ver dispatchWhoAmI), uma chamada
  // via `prisma` direto abre outra conexão e tenta mexer na MESMA linha
  // travada — trava esperando a transação que, por sua vez, está esperando
  // essa chamada terminar. Deadlock garantido, sempre expira no timeout
  // exato da transação (não é "lentidão", é isso).
  const listAssignments = async (): Promise<RoleAssignment[]> => {
    const rows = await client.assignment.findMany({ where: { gameId } })
    return rows.map((a) => ({
      playerId: a.playerId,
      role: a.role as RoleAssignment['role'],
      isDealer: a.isDealer,
      secret: a.secret as Record<string, unknown>,
    }))
  }

  return {
    snap,
    async updateSnap(patch) {
      await client.game.update({ where: { id: gameId }, data: { configSnap: j({ ...snap, ...patch }) } })
    },
    async updatePhase(phase) {
      await client.game.update({ where: { id: gameId }, data: { phase } })
    },
    async findAssignment(playerId) {
      const a = await client.assignment.findUnique({ where: { gameId_playerId: { gameId, playerId } } })
      if (!a) return null
      return {
        playerId: a.playerId,
        role: a.role as RoleAssignment['role'],
        isDealer: a.isDealer,
        secret: a.secret as Record<string, unknown>,
      }
    },
    listAssignments,
    async updateAssignmentSecret(playerId, secret) {
      await client.assignment.update({ where: { gameId_playerId: { gameId, playerId } }, data: { secret: j(secret) } })
    },
    async finalizeReveal(input) {
      // Re-busca fresco: um updateSnap pode ter rodado antes desta chamada
      // (na mesma ação), e resolveOutcome precisa ver esse estado mais
      // recente (ex.: livesByPlayer já com a eliminação aplicada), não o
      // snapshot congelado no início da chamada.
      const game = await client.game.findUnique({ where: { id: gameId } })
      if (!game) throw new Error('Jogo não encontrado')
      const freshSnap = game.configSnap as Record<string, unknown>
      const mode = getMode(game.modeId)
      const assignments = await listAssignments()
      const result = mode.resolveOutcome({
        assignments,
        votes: input?.votes ?? [],
        impostorGuess: input?.impostorGuess,
        winRuleId: (freshSnap.winRule as WinRuleId) ?? 'IMPOSTOR_VOTED_LOSES',
        config: freshSnap,
        answers: input?.answers,
      })
      await client.game.update({
        where: { id: gameId },
        data: { phase: 'reveal', result: j({ ...result, ...(input?.extra ?? {}) }), endedAt: new Date() },
      })
      return result
    },
  }
}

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
  /** word-hint/quem-sabe-mais: segundos por resposta na fase de perguntas/palpites (0 = sem limite). */
  answerTimeSec?: number
  /** quem-sabe-mais: regra de pontuação escolhida pelo host — moedas por
   * colocação (com aposta na final) ou +1/-1 por mais perto/mais longe (sem
   * aposta). Ver setup() em lib/game/modes/quem-sabe-mais.ts. */
  qsmScoringMode?: string
}

// ─── Start ────────────────────────────────────────────────────────────────────

export async function startGame(roomCode: string, hostPlayerId: string, config: GameConfig) {
  const room = await prisma.room.findUnique({
    where: { code: roomCode },
    include: { players: { orderBy: { joinedAt: 'asc' } } },
  })
  if (!room) throw new Error('Sala não encontrada')
  if (room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode iniciar')

  // Room.status pode ficar preso em IN_GAME mesmo depois que a partida já
  // acabou de verdade: se ninguém aperta "voltar pro lobby" no reveal e só
  // dá F5, a página já renderiza o lobby (olha pro Game com endedAt nulo,
  // não pro Room.status) — mas o campo em si só volta pra LOBBY quando
  // alguém chama resetToLobby. A fonte de verdade real de "tem jogo
  // rolando" é existir um Game sem endedAt; some com o vestígio também se
  // ninguém está mais conectado (partida abandonada no meio).
  if (room.status !== 'LOBBY') {
    const activeGame = await prisma.game.findFirst({ where: { roomId: room.id, endedAt: null } })
    const anyoneConnected = room.players.some((p) => p.connected)
    if (activeGame && anyoneConnected) throw new Error('Jogo já em andamento')
    if (activeGame && !anyoneConnected) {
      await prisma.game.update({ where: { id: activeGame.id }, data: { endedAt: new Date() } })
    }
  }

  const mode = getMode(config.modeId)
  if (room.players.length < mode.minPlayers) {
    throw new Error(`Mínimo de ${mode.minPlayers} jogadores para este modo`)
  }

  // Contagem global de uso de conteúdo estático (todas as salas), namespaced
  // por modo — tabela genérica pequena, tranquila de buscar inteira por modo.
  const contentUsageRows = await prisma.contentUsage.findMany({
    where: { id: { startsWith: `${config.modeId}:` } },
  })
  const contentUsagePrefix = `${config.modeId}:`
  const contentUsage = Object.fromEntries(
    contentUsageRows.map((r) => [r.id.slice(contentUsagePrefix.length), r.timesUsed]),
  )

  const ctx: SetupContext = {
    players: room.players.map((p) => ({ id: p.id, isHost: p.isHost })),
    config: config as unknown as Record<string, unknown>,
    contentSource: config.contentSource,
    roomConfig: (room.config as Record<string, unknown> | null) ?? {},
    contentUsage,
  }

  const setupResult = mode.setup(ctx)
  const assignments = Array.isArray(setupResult) ? setupResult : setupResult.assignments
  const setupMeta = Array.isArray(setupResult) ? {} : (setupResult.meta ?? {})
  // Memória entre partidas na mesma sala (ex.: quem-sabe-mais evitando
  // repetir pergunta) — merge raso no Room.config persistido, só quando o
  // modo pediu (a maioria não usa isso, não é obrigatório implementar).
  // Aplicado dentro da MESMA transação que grava `config: j(config)` mais
  // abaixo (já existia antes) — se escrito antes/fora da transação, aquele
  // update sobrescreve o Room.config inteiro e apaga este patch.
  const roomConfigPatch = Array.isArray(setupResult) ? null : (setupResult.roomConfigPatch ?? null)
  const contentUsageIds = Array.isArray(setupResult) ? [] : (setupResult.contentUsageIds ?? [])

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
  // quem-sabe-mais: mesmo campo/mecanismo, controlando a fase 'answering'
  // (palpite) — com padrão de 15s quando o host não escolheu nada no lobby
  // (word-hint não tem default: sem limite se omitido, comportamento mantido).
  const effectiveAnswerTimeSec =
    typeof config.answerTimeSec === 'number'
      ? config.answerTimeSec
      : firstPhase === 'answering' && config.modeId === 'quem-sabe-mais'
        ? 15
        : undefined
  const turnExpiresAt =
    (firstPhase === 'clueGiving' || firstPhase === 'answering') &&
    typeof effectiveAnswerTimeSec === 'number' && effectiveAnswerTimeSec > 0
      ? Date.now() + effectiveAnswerTimeSec * 1000
      : undefined

  const game = await prisma.$transaction(async (tx) => {
    const g = await tx.game.create({
      data: {
        roomId: room.id,
        modeId: config.modeId,
        phase: firstPhase,
        configSnap: j({
          ...config, turnOrder,
          // Persiste o default aplicado (ex.: 15s do quem-sabe-mais) quando o
          // host não escolheu nada — assim o próprio modo, ao reabrir
          // 'answering' pra próxima rodada (ver advanceReveal em
          // quem-sabe-mais.ts), usa o mesmo valor em vez de "sem limite".
          ...(typeof effectiveAnswerTimeSec === 'number' ? { answerTimeSec: effectiveAnswerTimeSec } : {}),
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
      data: { status: 'IN_GAME', config: j({ ...ctx.roomConfig, ...roomConfigPatch, ...config }) },
    })

    return g
  }, { timeout: 15_000 }) // default de 5s do Prisma estoura fácil sob latência
                           // maior da Neon (ver o mesmo ajuste em dispatchWhoAmI)

  // Contagem global de uso — só preferência de sorteio, nunca exclusão (ver
  // comentário no schema). De propósito FORA da transação acima e em
  // paralelo: é dado auxiliar, não crítico pra iniciar a partida, e uma
  // sequência de upserts *dentro* de uma transação escala mal (cada um é um
  // round-trip real até a Neon — com uma biblioteca grande de perguntas isso
  // já estourou o timeout de 15s). Se falhar, não derruba o início do jogo.
  if (contentUsageIds.length > 0) {
    try {
      await Promise.all(
        contentUsageIds.map((itemId) => {
          const id = `${contentUsagePrefix}${itemId}`
          return prisma.contentUsage.upsert({
            where: { id },
            create: { id, timesUsed: 1 },
            update: { timesUsed: { increment: 1 } },
          })
        }),
      )
    } catch {
      // best-effort — não deve travar o jogo já iniciado por causa disso
    }
  }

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
  // Chamado por CADA poll/refetch de CADA jogador — é aqui, e não num
  // cron/processo separado (a Vercel não roda nenhum), que a expiração de
  // votingExpiresAt/turnExpiresAt vira de fato uma transição de fase. Ver
  // resolveExpiredTimers: sem host-gate (qualquer jogador pode disparar) e
  // idempotente (a própria transição de fase impede reprocessar).
  await resolveExpiredTimers(gameId)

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

  // Três leituras independentes (não dependem uma da outra) — chamado a cada
  // poll/refetch de CADA jogador durante a partida inteira, então rodar em
  // paralelo em vez de sequencial corta 3 round-trips à Neon pra 1 aqui.
  const [votes, eligibleVoters, answers] = await Promise.all([
    prisma.vote.findMany({ where: { gameId }, select: { voterId: true } }),
    prisma.assignment.count({ where: { gameId, isDealer: false } }),
    // top10-duvido: histórico de respostas, sem revelar valid/matchedItem de
    // respostas nunca duvidadas (ver §5 do CLAUDE.md — sigilo até a duvida acontecer).
    prisma.answer.findMany({
      where: { gameId },
      orderBy: { order: 'asc' },
      include: { player: { select: { nick: true } } },
    }),
  ])
  const voteCount = votes.length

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
    | { questionId: string; type: string; text: string; teamResults: { teamId: string; questionText: string; playerAnswers: { playerId: string; nick: string; value: string }[]; matchCount: number; pointsAwarded: number }[] }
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
            : { teamId: tr.teamId, questionText: tr.questionText, playerAnswers: null, matchCount: null, pointsAwarded: null }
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
    teamNames: (snap.teamNames as Record<string, string> | undefined) ?? null,
    teamScores: (snap.teamScores as Record<string, number> | undefined) ?? null,
    currentRound: teamMembers ? currentRoundIndex + 1 : null,
    roundCount: (snap.roundCount as number | undefined) ?? null,
    currentQuestion,
    answeredPlayerIds: Object.keys(pendingRoundAnswers),
    revealOrder,
    revealStep,
    currentRoundResult,
    roundHistory: (snap.roundHistory as {
      questionId: string
      type: string
      text: string
      teamResults: { teamId: string; questionText: string; matchCount: number | null; pointsAwarded: number | null; playerAnswers: { playerId: string; nick: string; value: string }[] | null }[]
    }[] | undefined) ?? null,
    departedPlayerIds: (snap.departedPlayerIds as string[] | undefined) ?? [],
    // quem-sabe-mais: pergunta atual (NUNCA a resposta) + estado da rodada.
    // Palpites/apostas alheios ficam ocultos até revealStep alcançar aquele
    // jogador — mesmo cuidado de sigilo do currentRoundResult do who-knows-you.
    ...(() => {
      const qsmRoundQuestions = (snap.qsmRoundQuestions as { id: string; question: string; unit?: string }[] | undefined) ?? null
      if (!qsmRoundQuestions) {
        return {
          currentQuestionText: null, currentQuestionUnit: null,
          qsmRoundCount: null, qsmCurrentRoundIndex: null, qsmPlayerCoins: null,
          qsmAnsweredPlayerIds: null, qsmBettedPlayerIds: null,
          qsmRevealOrder: null, qsmRevealStep: null,
          qsmCurrentRoundResult: null, qsmRoundHistory: null,
          qsmScoringMode: null,
        }
      }
      const qsmCurrentRoundIndex = (snap.qsmCurrentRoundIndex as number | undefined) ?? 0
      const qsmQuestion = qsmRoundQuestions[qsmCurrentRoundIndex] ?? null
      const qsmPendingGuesses = (snap.qsmPendingGuesses as Record<string, number> | undefined) ?? {}
      const qsmPendingBets = (snap.qsmPendingBets as Record<string, { targetPlayerId: string; amount: number }> | undefined) ?? {}
      const qsmRevealOrder = (snap.qsmRevealOrder as string[] | null | undefined) ?? null
      const qsmRevealStep = (snap.qsmRevealStep as number | undefined) ?? 0
      const qsmCurrentRoundResultRaw = snap.qsmCurrentRoundResult as
        | { questionId: string; questionText: string; answer: number; unit?: string; playerResults: { playerId: string; guess: number | null; qualified: boolean; place: number | null; coins: number }[]; bets?: { bettorId: string; targetPlayerId: string; amount: number; correct: boolean }[] }
        | null
        | undefined
      // A resposta certa (`answer`) e qualquer palpite/aposta alheio só podem
      // sair daqui depois que o revealStep já passou por aquele jogador —
      // antes disso, nem o shape do playerResult daquele jogador é exposto.
      const qsmCurrentRoundResult = qsmCurrentRoundResultRaw
        ? {
            questionId: qsmCurrentRoundResultRaw.questionId,
            questionText: qsmCurrentRoundResultRaw.questionText,
            unit: qsmCurrentRoundResultRaw.unit,
            playerResults: qsmCurrentRoundResultRaw.playerResults.map((pr) => {
              const idx = qsmRevealOrder?.indexOf(pr.playerId) ?? -1
              const revealed = idx !== -1 && idx < qsmRevealStep
              return revealed
                ? pr
                : { playerId: pr.playerId, guess: null, qualified: null, place: null, coins: null }
            }),
            // A resposta certa e os detalhes de aposta só aparecem quando a
            // revelação inteira daquela rodada já terminou (revealStep
            // esgotou o revealOrder) — antes disso ficam null.
            answer: qsmRevealOrder && qsmRevealStep >= qsmRevealOrder.length ? qsmCurrentRoundResultRaw.answer : null,
            bets: qsmRevealOrder && qsmRevealStep >= qsmRevealOrder.length ? (qsmCurrentRoundResultRaw.bets ?? null) : null,
          }
        : null
      return {
        currentQuestionText: qsmQuestion?.question ?? null,
        currentQuestionUnit: qsmQuestion?.unit ?? null,
        qsmRoundCount: (snap.qsmRoundCount as number | undefined) ?? null,
        qsmCurrentRoundIndex,
        qsmPlayerCoins: (snap.qsmPlayerCoins as Record<string, number> | undefined) ?? null,
        qsmAnsweredPlayerIds: Object.keys(qsmPendingGuesses),
        qsmBettedPlayerIds: Object.keys(qsmPendingBets),
        // Na rodada final, a aposta acontece DEPOIS que os palpites já estão
        // travados mas ANTES da revelação (ver finishGuessing/closeBettingRound
        // no mode) — nesse meio-tempo `qsmCurrentRoundResult` ainda não existe
        // (só é calculado quando a aposta fecha), então o palpite numérico de
        // cada um vem direto de `qsmPendingGuesses`. Só exposto durante a
        // própria fase 'betting' — quem ainda ta respondendo em 'answering'
        // nunca vê o palpite alheio.
        qsmCurrentRoundGuesses: game.phase === 'betting' ? qsmPendingGuesses : null,
        qsmRevealOrder,
        qsmRevealStep,
        qsmCurrentRoundResult,
        qsmRoundHistory: (snap.qsmRoundHistory as unknown[] | undefined) ?? null,
        qsmScoringMode: (snap.qsmScoringMode as string | undefined) ?? 'coins',
      }
    })(),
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

  // Modos já migrados pro contrato onPlayerLeft (ADR-004) reconciliam o
  // próprio estado aqui — o engine não sabe (nem precisa saber) o shape
  // interno de cada modo. Modos ainda não migrados caem nos blocos abaixo.
  {
    const mode = getMode(game.modeId)
    if (mode.onPlayerLeft) {
      const helpers = buildRuntimeHelpers(gameId, snap)
      await mode.onPlayerLeft({ gameId, departedPlayerId, phase: game.phase, ...helpers })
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
  // própria (mode.actions.resolveReveal), não a genérica de impostor.
  if (game.modeId === 'who-am-i' && game.phase === 'discussion') {
    const mode = getMode(game.modeId)
    const action = mode.actions?.resolveReveal
    if (!action) throw new Error('Ação não suportada por este modo')
    const snap = game.configSnap as Record<string, unknown>
    const helpers = buildRuntimeHelpers(gameId, snap)
    await action({ gameId, playerId: hostPlayerId, phase: game.phase, args: {}, ...helpers })
    return 'reveal'
  }

  // who-knows-you: fechar a montagem de times precisa recalcular o alvo das
  // perguntas "freeAboutMember" com a composição FINAL (pode ter mudado com
  // trocas de time), não a genérica de transição de fase.
  if (game.modeId === 'who-knows-you' && game.phase === 'teamAssign') {
    const mode = getMode(game.modeId)
    const action = mode.actions?.confirmTeams
    if (!action) throw new Error('Ação não suportada por este modo')
    const snap = game.configSnap as Record<string, unknown>
    const helpers = buildRuntimeHelpers(gameId, snap)
    await action({ gameId, playerId: hostPlayerId, phase: game.phase, args: {}, ...helpers })
    return 'teamAnswering'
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

async function skipTurnInternal(gameId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { clues: true },
  })
  if (!game) throw new Error('Jogo não encontrado')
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

export async function skipTurn(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode pular turno')
  return skipTurnInternal(gameId)
}

// ─── Expiração preguiçosa de timers (voto/turno) ──────────────────────────────
// Não há cron/processo em background na Vercel (serverless, ver CLAUDE.md §3)
// — então em vez disso, QUALQUER poll de estado público (getPublicGameState)
// verifica se o timer da fase atual já venceu e, se sim, aplica a mesma
// transição que o host aplicaria manualmente (fechar votação / pular turno).
// Não é gated em hostPlayerId: precisa disparar a partir do poll de QUALQUER
// jogador, inclusive se o host caiu.
//
// Idempotência: cada "claim" roda dentro de uma transação com lock (SELECT
// ... FOR UPDATE no Game) que primeiro CONFERE a fase/expiração e already
// LIMPA o campo de expiração antes de qualquer efeito colateral (revealGame,
// skipTurnInternal) — dois polls concorrentes disputam a mesma linha
// travada; só o primeiro vê o timer ainda "armado" e ganha o direito de
// disparar a transição, o segundo já vê o campo limpo e não faz nada.

async function claimVotingExpiry(gameId: string): Promise<{ winRule: string } | null> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Game" WHERE id = ${gameId} FOR UPDATE`
    const game = await tx.game.findUnique({ where: { id: gameId } })
    if (!game || game.phase !== 'voting') return null
    const snap = game.configSnap as Record<string, unknown>
    const votingExpiresAt = snap.votingExpiresAt as number | undefined
    if (!votingExpiresAt || Date.now() < votingExpiresAt) return null

    const nextSnap = { ...snap }
    delete nextSnap.votingExpiresAt
    await tx.game.update({ where: { id: gameId }, data: { configSnap: j(nextSnap) } })
    return { winRule: (snap.winRule as string) ?? '' }
  })
}

async function claimTurnExpiry(gameId: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Game" WHERE id = ${gameId} FOR UPDATE`
    const game = await tx.game.findUnique({ where: { id: gameId } })
    if (!game || game.phase !== 'clueGiving') return false
    const snap = game.configSnap as Record<string, unknown>
    const turnExpiresAt = snap.turnExpiresAt as number | undefined
    if (!turnExpiresAt || Date.now() < turnExpiresAt) return false

    const nextSnap = { ...snap }
    delete nextSnap.turnExpiresAt
    await tx.game.update({ where: { id: gameId }, data: { configSnap: j(nextSnap) } })
    return true
  })
}

async function claimAnsweringExpiry(gameId: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Game" WHERE id = ${gameId} FOR UPDATE`
    const game = await tx.game.findUnique({ where: { id: gameId } })
    if (!game || game.phase !== 'answering') return false
    const snap = game.configSnap as Record<string, unknown>
    const turnExpiresAt = snap.turnExpiresAt as number | undefined
    if (!turnExpiresAt || Date.now() < turnExpiresAt) return false

    const nextSnap = { ...snap }
    delete nextSnap.turnExpiresAt
    await tx.game.update({ where: { id: gameId }, data: { configSnap: j(nextSnap) } })
    return true
  })
}

/**
 * Fecha genericamente a rodada de "palpite pendente" de qualquer modo que
 * tenha fase 'answering' com timer e registre a ação `skipPendingAnswers` no
 * próprio registry (ex.: quem-sabe-mais) — igual ao que o host dispararia na
 * mão, só que sem exigir `hostPlayerId`. O engine não conhece o shape
 * interno do modo: só sabe que "existe uma ação chamada assim, dispare-a".
 */
async function autoSkipPendingAnswers(gameId: string): Promise<void> {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) return
  const mode = getMode(game.modeId)
  const action = mode.actions?.skipPendingAnswers
  if (!action) return
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  try {
    await action({ gameId, playerId: '', phase: game.phase, args: {}, ...helpers })
  } catch {
    // Idempotência: entre o claim (que já limpou turnExpiresAt) e esta chamada,
    // outro poll concorrente ou o host podem ter fechado a rodada manualmente
    // — skipPendingAnswers lança nesse caso ("nada pendente"), tratado como no-op.
  }
}

/**
 * Verificação preguiçosa: se o deadline da fase atual (votação, turno de
 * dicas ou palpite) já passou e ninguém (nenhum host) já fechou manualmente,
 * resolve aqui mesmo — reaproveitando a MESMA lógica de fechamento que o
 * host dispararia (`revealGame`/`skipTurnInternal`/`skipPendingAnswers`), só
 * que sem exigir `hostPlayerId`. Chamado no topo de `getPublicGameState`
 * (ver ali). Não lança em condições normais (nada expirado) — só propaga
 * erros inesperados de banco.
 */
export async function resolveExpiredTimers(gameId: string): Promise<void> {
  // Traz o configSnap JUNTO nesta primeira leitura (era só phase/endedAt) pra
  // conseguir pré-filtrar a expiração FORA do lock. Continua sendo 1 round-trip.
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    select: { phase: true, endedAt: true, configSnap: true },
  })
  if (!game || game.endedAt) return

  const snap = game.configSnap as Record<string, unknown>
  // Pré-filtro barato: só entra na transação com SELECT ... FOR UPDATE quando o
  // prazo JÁ parece vencido — que é exatamente quando o lock se justifica. Na
  // esmagadora maioria dos polls nada venceu, e antes cada um pagava
  // BEGIN + FOR UPDATE + findUnique + COMMIT (4 round-trips) só pra reconfirmar
  // isso. A `claim*` dentro do lock continua reconferindo fase+expiração, então
  // a idempotência não muda — este check é só um atalho pra não travar a linha
  // no caso comum. Ver auditoria de performance (achado P0).
  const notExpired = (expiresAt: number | undefined): boolean =>
    !expiresAt || Date.now() < expiresAt

  if (game.phase === 'voting') {
    if (notExpired(snap.votingExpiresAt as number | undefined)) return
    const claimed = await claimVotingExpiry(gameId)
    if (!claimed) return
    if (claimed.winRule === 'IMPOSTOR_VOTED_BUT_GUESSES_WINS') {
      await prisma.game.update({ where: { id: gameId }, data: { phase: 'impostorGuess' } })
    } else {
      await revealGame(gameId)
    }
    return
  }

  if (game.phase === 'clueGiving') {
    if (notExpired(snap.turnExpiresAt as number | undefined)) return
    const claimed = await claimTurnExpiry(gameId)
    if (!claimed) return
    await skipTurnInternal(gameId)
    return
  }

  if (game.phase === 'answering') {
    if (notExpired(snap.turnExpiresAt as number | undefined)) return
    const claimed = await claimAnsweringExpiry(gameId)
    if (!claimed) return
    await autoSkipPendingAnswers(gameId)
  }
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
// Lógica real mora em lib/game/modes/top10-duvido.ts (mode.actions) — ver
// ADR-004. Aqui só busca o jogo, monta os helpers e despacha.

export async function submitAnswer(gameId: string, playerId: string, text: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const mode = getMode(game.modeId)
  const action = mode.actions?.submitAnswer
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  return action({ gameId, playerId, phase: game.phase, args: { text }, ...helpers }) as Promise<{ ok: true }>
}

export async function submitChallenge(gameId: string, challengerId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const mode = getMode(game.modeId)
  const action = mode.actions?.submitChallenge
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  return action({ gameId, playerId: challengerId, phase: game.phase, args: {}, ...helpers }) as Promise<{ phaseChanged: 'reveal' | null }>
}

// ─── who-knows-you: resposta em time + revelação encenada ────────────────────
// Lógica real mora em lib/game/modes/who-knows-you.ts (mode.actions) — ver
// ADR-004. Aqui só busca o jogo (e, no advanceReveal, confere o host), monta
// os helpers e despacha.

export async function submitTeamAnswer(gameId: string, playerId: string, value: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const mode = getMode(game.modeId)
  const action = mode.actions?.submitTeamAnswer
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  return action({ gameId, playerId, phase: game.phase, args: { value }, ...helpers }) as Promise<{ phaseChanged: 'roundReveal' | null }>
}

export async function advanceReveal(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode revelar')
  const mode = getMode(game.modeId)
  const action = mode.actions?.advanceReveal
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  return action({ gameId, playerId: hostPlayerId, phase: game.phase, args: {}, ...helpers }) as Promise<{ phaseChanged: 'roundReveal' | 'teamAnswering' | 'reveal' | null }>
}

export async function skipPendingAnswers(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode pular')
  const mode = getMode(game.modeId)
  const action = mode.actions?.skipPendingAnswers
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  return action({ gameId, playerId: hostPlayerId, phase: game.phase, args: {}, ...helpers }) as Promise<{ phaseChanged: 'roundReveal' | null }>
}

// ─── quem-sabe-mais: palpite numérico + aposta final ──────────────────────────
// Lógica real mora em lib/game/modes/quem-sabe-mais.ts (mode.actions) — ver
// ADR-004. Aqui só busca o jogo, monta os helpers e despacha. `skipPendingAnswers`
// já existente acima é reaproveitado (o modo usa a mesma chave de ação).

export async function submitGuess(gameId: string, playerId: string, value: number) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const mode = getMode(game.modeId)
  const action = mode.actions?.submitGuess
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  return action({ gameId, playerId, phase: game.phase, args: { value }, ...helpers }) as Promise<{ phaseChanged: 'betting' | 'roundReveal' | null }>
}

export async function submitBet(gameId: string, playerId: string, targetPlayerId: string, amount: number) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const mode = getMode(game.modeId)
  const action = mode.actions?.submitBet
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  return action({ gameId, playerId, phase: game.phase, args: { targetPlayerId, amount }, ...helpers }) as Promise<{ phaseChanged: 'roundReveal' | null }>
}

export async function switchTeam(gameId: string, playerId: string, teamId: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const mode = getMode(game.modeId)
  const action = mode.actions?.switchTeam
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  await action({ gameId, playerId, phase: game.phase, args: { teamId }, ...helpers })
}

export async function renameTeam(gameId: string, playerId: string, teamId: string, name: string) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const mode = getMode(game.modeId)
  const action = mode.actions?.renameTeam
  if (!action) throw new Error('Ação não suportada por este modo')
  const snap = game.configSnap as Record<string, unknown>
  const helpers = buildRuntimeHelpers(gameId, snap)
  await action({ gameId, playerId, phase: game.phase, args: { teamId, name }, ...helpers })
}

// ─── Quem Sou Eu ──────────────────────────────────────────────────────────────
// Lógica real mora em lib/game/modes/who-am-i.ts (mode.actions) — ver
// ADR-004. Aqui só busca o jogo, monta os helpers e despacha.

// Distribuição de personagens tem estado compartilhado sensível a corrida
// (pendingVotes/usedCharacters em configSnap, lido-modificado-escrito por
// jogador): sem lock, dois votos quase simultâneos podem ler o mesmo snap
// "velho" e o segundo escrever por cima do primeiro (voto some) ou disparar
// dois sorteios de candidatos (personagem repetido). SELECT ... FOR UPDATE
// serializa os dispatches desta partida — só desta partida, não trava outras.
// Só as actions que de fato mutam estado compartilhado (voto/escrita de
// personagem, palpite) precisam do lock transacional — ver dispatchWhoAmI.
// Leituras (getWhoAmIState/getOthersCharacters/getGuessStatus) são chamadas a
// cada poll/refetch de cada jogador; se também passassem pelo SELECT FOR
// UPDATE, ficariam disputando a mesma linha com as escritas o tempo todo,
// empurrando a duração real da transação de escrita pra perto do timeout (foi
// isso que estourou os 5s default do Prisma na Neon).
function dispatchWhoAmIReadOnly(actionName: string) {
  return async (gameId: string, playerId: string, arg?: unknown) => {
    const game = await prisma.game.findUnique({ where: { id: gameId } })
    if (!game) throw new Error('Jogo não encontrado')
    const mode = getMode(game.modeId)
    const action = mode.actions?.[actionName]
    if (!action) throw new Error('Ação não suportada por este modo')
    const snap = game.configSnap as Record<string, unknown>
    const helpers = buildRuntimeHelpers(gameId, snap)
    const args = arg === undefined ? {} : (typeof arg === 'object' && arg !== null ? arg as Record<string, unknown> : { value: arg })
    return action({ gameId, playerId, phase: game.phase, args, ...helpers })
  }
}

function dispatchWhoAmI(actionName: string) {
  return async (gameId: string, playerId: string, arg?: unknown) => {
    return prisma.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM "Game" WHERE id = ${gameId} FOR UPDATE`
        const game = await tx.game.findUnique({ where: { id: gameId } })
        if (!game) throw new Error('Jogo não encontrado')
        const mode = getMode(game.modeId)
        const action = mode.actions?.[actionName]
        if (!action) throw new Error('Ação não suportada por este modo')
        const snap = game.configSnap as Record<string, unknown>
        const helpers = buildRuntimeHelpers(gameId, snap, tx)
        const args = arg === undefined ? {} : (typeof arg === 'object' && arg !== null ? arg as Record<string, unknown> : { value: arg })
        return action({ gameId, playerId, phase: game.phase, args, ...helpers })
      },
      // Default do Prisma é 5s — no Neon (serverless, latência maior por
      // round-trip), resolver o último voto de uma rodada (várias queries
      // sequenciais dentro do lock) estourava isso e a transação era
      // abortada no meio, sem nada ter sido de fato commitado.
      { timeout: 15_000, maxWait: 10_000 },
    )
  }
}

export async function submitCharacterWrite(gameId: string, writerId: string, character: string) {
  return dispatchWhoAmI('submitCharacterWrite')(gameId, writerId, { character }) as Promise<{ phaseChanged: 'discussion' | null }>
}

// Escape hatch do host: se o escritor/votante sorteado pra vez nunca
// responde, a fase de distribuição de personagens travava pra sempre sem
// nenhum recurso (ver ADR — mesma família de skipPendingAnswers/
// skipTeamAnswerPending). Precisa do mesmo lock transacional de
// dispatchWhoAmI (estado compartilhado sensível a corrida), então passa
// pelo host check ANTES de entrar na transação, e delega o resto pro modo.
export async function skipPendingCharacterWrites(gameId: string, hostPlayerId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { hostPlayerId: true } } },
  })
  if (!game) throw new Error('Jogo não encontrado')
  if (game.room.hostPlayerId !== hostPlayerId) throw new Error('Apenas o host pode pular')
  return dispatchWhoAmI('skipPendingCharacterWrites')(gameId, hostPlayerId) as Promise<{ phaseChanged: 'discussion' | null }>
}

export async function submitCharacterVote(gameId: string, voterId: string, candidateIndex: number) {
  return dispatchWhoAmI('submitCharacterVote')(gameId, voterId, { candidateIndex }) as Promise<{ phaseChanged: 'discussion' | null }>
}

export async function getWhoAmIState(gameId: string, playerId: string) {
  return dispatchWhoAmIReadOnly('getWhoAmIState')(gameId, playerId)
}

export async function getOthersCharacters(gameId: string, playerId: string) {
  const result = await dispatchWhoAmIReadOnly('getOthersCharacters')(gameId, playerId) as { others: unknown[] }
  return result.others
}

export async function submitCharacterGuess(gameId: string, playerId: string, guess: string) {
  return dispatchWhoAmI('submitCharacterGuess')(gameId, playerId, { guess }) as Promise<{ correct: boolean; alreadySolved: boolean; attempts?: number; phaseChanged?: 'reveal' }>
}

export async function getGuessStatus(gameId: string, playerId: string) {
  return dispatchWhoAmIReadOnly('getGuessStatus')(gameId, playerId)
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

  const voteLog = game.votes.map((v) => ({ voterId: v.voterId, targetId: v.targetId }))

  await prisma.game.update({
    where: { id: gameId },
    data: { phase: 'reveal', result: j({ ...result, revealSecrets, voteLog }), endedAt: new Date() },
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
