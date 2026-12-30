import { faceOf } from '../content/player-faces'
import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { getMode } from '../modes'
import { resolveWinRule, topVoted } from '../win-rules'
import { loadDrawMemory, recordShown } from '../content/seen'
import { roundOfTurn } from '../turns'
import { tvStatus } from '../tv-status'
import type { PistasPrivate, PistasResult } from '../modes/pistas'
import type { FiadaPrivate } from '../modes/conversa-fiada'
import type { MedidaPrivate, MedidaResult } from '../modes/na-medida'
import type { RankPrivate, RankResult } from '../modes/ranking-maluco'
import type { StopPrivate, StopResult } from '../modes/stop'
import type { LeilaoMoveResult, LeilaoPrivate } from '../modes/quem-da-menos'
import type { SetupContext, ShownContent, WinRuleId, ContentSourceType, RoleAssignment, ModeRuntimeHelpers, GameResult } from '../types'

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

  // Acumula os patches desta chamada: dois updateSnap seguidos na mesma ação
  // somam, em vez de o segundo apagar o primeiro.
  let current = snap

  return {
    snap,
    db: client,
    async updateSnap(patch) {
      current = { ...current, ...patch }
      await client.game.update({ where: { id: gameId }, data: { configSnap: j(current) } })
    },
    async updateRoomConfig(patch) {
      // Num comando só: ler e regravar o config inteiro apagaria o que mudou no meio.
      await client.$executeRaw`
        UPDATE "Room" SET config = COALESCE(config, '{}'::jsonb) || ${JSON.stringify(patch)}::jsonb
        WHERE id = (SELECT "roomId" FROM "Game" WHERE id = ${gameId})`
    },
    async drawMemory() {
      const game = await client.game.findUniqueOrThrow({ where: { id: gameId }, select: { roomId: true, modeId: true } })
      return loadDrawMemory(client, game.roomId, game.modeId)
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

// ─── Porta única de escrita ───────────────────────────────────────────────────

type LockedGame = NonNullable<Awaited<ReturnType<typeof loadLockedGame>>>

async function loadLockedGame(tx: Prisma.TransactionClient, gameId: string) {
  await tx.$queryRaw`SELECT id FROM "Game" WHERE id = ${gameId} FOR UPDATE`
  return tx.game.findUnique({
    where: { id: gameId },
    include: { room: { select: { hostPlayerId: true } } },
  })
}

/**
 * TODA escrita numa partida em andamento passa por aqui. A linha do Game é
 * travada e só DEPOIS o estado é lido: duas ações simultâneas entram em fila,
 * e a segunda enxerga o que a primeira gravou. Sem isso, dois celulares
 * enviando juntos liam o mesmo configSnap e um apagava a resposta do outro.
 *
 * Dentro de `fn`, usar sempre `tx` (ou os helpers), nunca o `prisma` global:
 * outra conexão esperaria a linha que esta transação segura.
 */
async function withGameLock<T>(
  gameId: string,
  fn: (tx: Prisma.TransactionClient, game: LockedGame) => Promise<T>,
): Promise<T> {
  const { result, roomId, modeId, shown } = await prisma.$transaction(
    async (tx) => {
      const game = await loadLockedGame(tx, gameId)
      if (!game) throw new Error('Jogo não encontrado')
      const result = await fn(tx, game)
      return { result, roomId: game.roomId, modeId: game.modeId, shown: await newlyShown(tx, game) }
    },
    // O default de 5s do Prisma estoura fácil com a latência da Neon.
    { timeout: 15_000, maxWait: 10_000 },
  )
  await recordShown(roomId, modeId, shown)
  return result
}

/** O que esta jogada pôs na mesa e antes não estava lá. */
async function newlyShown(tx: Prisma.TransactionClient, before: LockedGame): Promise<ShownContent[]> {
  const { shownContent } = getMode(before.modeId)
  if (!shownContent) return []
  const after = await tx.game.findUnique({ where: { id: before.id }, select: { phase: true, configSnap: true } })
  if (!after) return []
  const old = new Set(shownContent({ snap: before.configSnap as Record<string, unknown>, phase: before.phase }).map((s) => s.id))
  return shownContent({ snap: after.configSnap as Record<string, unknown>, phase: after.phase }).filter((s) => !old.has(s.id))
}

function assertHost(game: LockedGame, playerId: string, message: string) {
  if (game.room.hostPlayerId !== playerId) throw new Error(message)
}

/** Executa uma ação de modo dentro de uma trava já aberta. */
async function runModeAction<T>(
  tx: Prisma.TransactionClient,
  game: { id: string; modeId: string; phase: string; configSnap: unknown },
  playerId: string,
  actionName: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const action = getMode(game.modeId).actions?.[actionName]
  if (!action) throw new Error('Ação não suportada por este modo')
  const helpers = buildRuntimeHelpers(game.id, game.configSnap as Record<string, unknown>, tx)
  return action({ gameId: game.id, playerId, phase: game.phase, args, ...helpers }) as Promise<T>
}

/** Trava a partida e executa a ação do modo. */
async function dispatchAction<T>(
  gameId: string,
  playerId: string,
  actionName: string,
  args: Record<string, unknown> = {},
  hostOnlyMessage?: string,
): Promise<T> {
  return withGameLock(gameId, (tx, game) => {
    if (hostOnlyMessage) assertHost(game, playerId, hostOnlyMessage)
    return runModeAction<T>(tx, game, playerId, actionName, args)
  })
}

/** Leituras de modo não disputam a trava: são chamadas a cada poll. */
async function readModeState<T>(gameId: string, playerId: string, actionName: string): Promise<T> {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new Error('Jogo não encontrado')
  const action = getMode(game.modeId).actions?.[actionName]
  if (!action) throw new Error('Ação não suportada por este modo')
  const helpers = buildRuntimeHelpers(gameId, game.configSnap as Record<string, unknown>)
  return action({ gameId, playerId, phase: game.phase, args: {}, ...helpers }) as Promise<T>
}

// ─── Turnos de dica ───────────────────────────────────────────────────────────

/**
 * De quem é a vez vem de um índice próprio, não da contagem de dicas: quando
 * alguém sai da sala as dicas dela são apagadas, e a contagem voltaria atrás.
 * O fallback cobre partidas iniciadas antes deste campo existir.
 */
function turnIndexOf(snap: Record<string, unknown>, clueCount: number): number {
  return typeof snap.turnIndex === 'number' ? snap.turnIndex : clueCount
}

function freshTurnDeadline(snap: Record<string, unknown>): number | undefined {
  const sec = snap.answerTimeSec
  return typeof sec === 'number' && sec > 0 ? Date.now() + sec * 1000 : undefined
}

/** Fecha o turno atual com `text` e passa a vez, tudo na transação recebida. */
async function closeTurn(tx: Prisma.TransactionClient, game: LockedGame, text: string) {
  const snap = game.configSnap as Record<string, unknown>
  const turnOrder = (snap.turnOrder as string[]) ?? []
  const index = turnIndexOf(snap, await tx.clue.count({ where: { gameId: game.id } }))
  if (index >= turnOrder.length) throw new Error('Todos já jogaram')

  const clue = await tx.clue.create({
    data: { gameId: game.id, playerId: turnOrder[index], text, order: index },
  })
  const finished = index + 1 >= turnOrder.length
  await tx.game.update({
    where: { id: game.id },
    data: {
      configSnap: j({ ...snap, turnIndex: index + 1, turnExpiresAt: finished ? undefined : freshTurnDeadline(snap) }),
      ...(finished ? { phase: 'discussion' } : {}),
    },
  })
  return { clue, phaseChanged: finished ? ('discussion' as const) : null }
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
  top10EndRule?: 'lives' | 'list'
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
  // pistas
  pistasGuess?: string
  pistasJudge?: string
  pistasPowers?: boolean
  pistasGoal?: number
  // amigo-da-onca
  /** Quem lê a carta antes dos outros (null = todo mundo vê junto). */
  oncaReaderId?: string | null
  oncaAdult?: boolean
  oncaGoal?: number
  // na-medida
  medidaStyle?: string
  medidaLength?: string
  // ranking-maluco
  rankStyle?: string
  rankLength?: string
  // stop
  stopThemes?: string[]
  stopRounds?: number
  stopTimeSec?: number
  // quem-da-menos
  leilaoStyle?: string
  leilaoPack?: string
  leilaoClueSec?: number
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
  // acabou de verdade: o campo só volta pra LOBBY quando alguém chama
  // resetToLobby. A fonte de verdade real de "tem jogo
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

  const ctx: SetupContext = {
    players: room.players.map((p) => ({ id: p.id, isHost: p.isHost, face: faceOf(p) })),
    config: config as unknown as Record<string, unknown>,
    contentSource: config.contentSource,
    sessionMode: room.sessionMode,
    roomConfig: (room.config as Record<string, unknown> | null) ?? {},
    memory: await loadDrawMemory(prisma, room.id, config.modeId),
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
  const firstPhase =
    (Array.isArray(setupResult) ? undefined : setupResult.firstPhase) ??
    mode.phases.filter((p) => p !== 'setup')[0] ??
    'discussion'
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
    // Dois toques em "Começar" criavam duas partidas na mesma sala. A trava
    // na Room enfileira os inícios, e o segundo encontra a partida do primeiro.
    await tx.$queryRaw`SELECT id FROM "Room" WHERE id = ${room.id} FOR UPDATE`
    const fresh = await tx.room.findUnique({ where: { id: room.id }, select: { status: true } })
    const running = await tx.game.findFirst({ where: { roomId: room.id, endedAt: null }, select: { id: true } })
    if (running && fresh?.status === 'IN_GAME') throw new Error('Jogo já em andamento')
    if (running) {
      await tx.game.updateMany({ where: { roomId: room.id, endedAt: null }, data: { endedAt: new Date() } })
    }

    const g = await tx.game.create({
      data: {
        roomId: room.id,
        modeId: config.modeId,
        phase: firstPhase,
        configSnap: j({
          ...config, turnOrder, turnIndex: 0,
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
      data: { status: 'IN_GAME', config: j({ ...ctx.roomConfig, ...roomConfigPatch, ...config, wishes: {}, hostAsks: {}, hostRefusals: {} }) },
    })

    return g
  }, { timeout: 15_000 }) // default de 5s do Prisma estoura fácil sob latência
                           // maior da Neon (ver o mesmo ajuste em dispatchWhoAmI)

  // Fora da transação de propósito: é só preferência de sorteio, e uma falha
  // aqui não pode derrubar o início do jogo.
  const shown = mode.shownContent?.({ snap: game.configSnap as Record<string, unknown>, phase: game.phase }) ?? []
  await recordShown(room.id, mode.id, shown)

  return game
}

// ─── Leitura ──────────────────────────────────────────────────────────────────

export async function getActiveGame(roomId: string) {
  return prisma.game.findFirst({
    where: { roomId, endedAt: null },
    orderBy: { startedAt: 'desc' },
  })
}

/** A partida da sala, mesmo encerrada: quem recarrega no resultado continua
 *  nele até o host voltar pro lobby. Partida abortada, sem resultado, não conta. */
export async function getCurrentGame(roomId: string) {
  const game = await prisma.game.findFirst({ where: { roomId }, orderBy: { startedAt: 'desc' }, select: { id: true, phase: true, endedAt: true } })
  return game && game.endedAt && game.phase !== 'reveal' ? null : game
}

/** O que `getPublicGameState` lê. O Answer traz segredo: o que pode sair é decidido lá. */
function loadPublicGame(gameId: string) {
  return Promise.all([
    prisma.game.findUnique({
      where: { id: gameId },
      include: {
        clues: {
          orderBy: { order: 'asc' },
          include: { player: { select: { nick: true } } },
        },
        room: {
          include: {
            // A mais nova: um celular que dormiu descobre que a dele já passou.
            games: { orderBy: { startedAt: 'desc' }, take: 1, select: { id: true } },
            players: {
              select: { id: true, nick: true, color: true, face: true, isHost: true, connected: true },
              orderBy: { joinedAt: 'asc' },
            },
          },
        },
      },
    }),
    prisma.vote.findMany({ where: { gameId }, select: { voterId: true } }),
    prisma.assignment.count({ where: { gameId, isDealer: false } }),
    prisma.answer.findMany({
      where: { gameId },
      orderBy: { order: 'asc' },
      include: { player: { select: { nick: true } } },
    }),
  ])
}

export async function getPublicGameState(gameId: string) {
  // Chamado por CADA poll/refetch de CADA jogador — é aqui, e não num
  // cron/processo separado (a Vercel não roda nenhum), que a expiração de
  // votingExpiresAt/turnExpiresAt vira de fato uma transição de fase. Ver
  // resolveExpiredTimers: sem host-gate (qualquer jogador pode disparar) e
  // idempotente (a própria transição de fase impede reprocessar).
  //
  // Tudo numa ida só ao banco. Só quando um prazo venceu é que lê de novo.
  let loaded = await loadPublicGame(gameId)
  if (loaded[0] && !loaded[0].endedAt && isExpired(loaded[0].phase, loaded[0].configSnap as Record<string, unknown>)) {
    await resolveExpiredTimers(gameId)
    loaded = await loadPublicGame(gameId)
  }
  const [game, votes, eligibleVoters, answers] = loaded
  if (!game) return null

  const snap = game.configSnap as Record<string, unknown>
  const turnOrder = (snap.turnOrder as string[]) ?? []

  // word-hint repaginado: 1 pergunta coringa por rodada, todo mundo responde
  // (a resposta é o próprio Clue). Rodada atual = quantas voltas completas de
  // turnOrder já rolaram, igual ao cálculo de "de quem é a vez" acima.
  // `roundQuestions` também é usado pelo who-knows-you, com outro formato e com
  // as rodadas futuras dentro: só o word-hint pode expor este campo.
  const turnIndex = turnIndexOf(snap, game.clues.length)
  const currentClueRoundIndex = roundOfTurn(turnOrder, turnIndex)
  const clueRoundQuestions =
    game.modeId === 'word-hint'
      ? ((snap.roundQuestions as string[] | undefined)?.slice(0, currentClueRoundIndex + 1) ?? null)
      : null
  const currentClueQuestion = clueRoundQuestions?.[currentClueRoundIndex] ?? null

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
    /** A sala já voltou pro lobby ou começou outra partida: esta tela ficou velha. */
    over: game.room.status === 'LOBBY' || game.room.games[0]?.id !== game.id,
    revealKey: revealKeyOf(game),
    modeId: game.modeId,
    // O tema/categoria é público (precisa ser, senão ninguém sabe o que responder) —
    // só os 10 itens da lista (top10Targets) são segredo e nunca saem daqui.
    top10Title: (snap.top10Title as string | undefined) ?? null,
    top10ListNumber: ((snap.top10FinishedTitles as string[] | undefined)?.length ?? 0) + 1,
    currentClueQuestion,
    clueRoundQuestions: clueRoundQuestions,
    turnOrder,
    turnIndex,
    clueRound: currentClueRoundIndex,
    currentTurnPlayerId:
      game.phase === 'clueGiving'
        ? (turnOrder[turnIndex] ?? null)
        : game.phase === 'answering'
        ? ((snap.currentTurnPlayerId as string | undefined) ?? null)
        : null,
    clues: game.clues.map((c) => ({
      playerId: c.playerId,
      nick: c.player.nick,
      text: c.text,
      order: c.order,
      round: roundOfTurn(turnOrder, c.order),
    })),
    voteCount,
    votedPlayerIds: votes.map((v) => v.voterId),
    eligibleVoters,
    votingExpiresAt: (snap.votingExpiresAt as number | undefined) ?? null,
    votingRound: (snap.revoteCount as number | undefined) ?? 0,
    turnExpiresAt: (snap.turnExpiresAt as number | undefined) ?? null,
    guesserId: (snap.guesserId as string | undefined) ?? null,
    guessExpiresAt: (snap.guessExpiresAt as number | undefined) ?? null,
    answerTimeSec: (snap.answerTimeSec as number | undefined) ?? null,
    livesByPlayer: (snap.livesByPlayer as Record<string, number> | undefined) ?? null,
    pendingAnswer: pendingAnswerSnap
      ? { playerId: pendingAnswerSnap.playerId, text: pendingAnswerSnap.text }
      : null,
    answers: answers.filter((a) => a.order >= ((snap.top10ListStart as number | undefined) ?? 0)).map((a) => ({
      playerId: a.playerId,
      nick: a.player.nick,
      text: a.text,
      order: a.order,
      challenged: a.challengedBy !== null,
      valid: a.challengedBy !== null ? a.valid : null,
      // Duvidar é público: só existe depois que alguém duvidou.
      challengedBy: a.challengedBy,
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
      const qsmOpen = !!qsmRevealOrder && qsmRevealStep >= qsmRevealOrder.length
      // O saldo já é gravado com a rodada paga; até a resposta sair, mostra o de antes.
      const qsmPlayerCoins = { ...((snap.qsmPlayerCoins as Record<string, number> | undefined) ?? {}) }
      if (game.phase === 'roundReveal' && qsmCurrentRoundResultRaw && !qsmOpen) {
        for (const r of qsmCurrentRoundResultRaw.playerResults) if (r.playerId in qsmPlayerCoins) qsmPlayerCoins[r.playerId] -= r.coins
        for (const b of qsmCurrentRoundResultRaw.bets ?? []) if (b.bettorId in qsmPlayerCoins) qsmPlayerCoins[b.bettorId] -= b.correct ? b.amount : -b.amount
      }
      const qsmCurrentRoundResult = qsmCurrentRoundResultRaw
        ? {
            questionId: qsmCurrentRoundResultRaw.questionId,
            questionText: qsmCurrentRoundResultRaw.questionText,
            unit: qsmCurrentRoundResultRaw.unit,
            playerResults: qsmCurrentRoundResultRaw.playerResults.map((pr) => {
              const idx = qsmRevealOrder?.indexOf(pr.playerId) ?? -1
              const revealed = idx !== -1 && idx < qsmRevealStep
              // Moeda, colocação e "passou" dizem de que lado a resposta está:
              // só saem junto com ela.
              return qsmOpen ? pr : { playerId: pr.playerId, guess: revealed ? pr.guess : null, qualified: null, place: null, coins: null }
            }),
            // A resposta certa e os detalhes de aposta só aparecem quando a
            // revelação inteira daquela rodada já terminou (revealStep
            // esgotou o revealOrder) — antes disso ficam null.
            answer: qsmOpen ? qsmCurrentRoundResultRaw.answer : null,
            bets: qsmOpen ? (qsmCurrentRoundResultRaw.bets ?? null) : null,
          }
        : null
      return {
        currentQuestionText: qsmQuestion?.question ?? null,
        currentQuestionUnit: qsmQuestion?.unit ?? null,
        qsmRoundCount: (snap.qsmRoundCount as number | undefined) ?? null,
        qsmCurrentRoundIndex,
        qsmPlayerCoins,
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
    tv: tvStatus(game.room.config),
    ...getMode(game.modeId).publicState?.({ snap, phase: game.phase, hostPlayerId: game.room.hostPlayerId }),
  }
}

// ─── Jogador saiu no meio da partida ──────────────────────────────────────────

const MIN_PLAYERS_WITH_IMPOSTOR = 3

/**
 * Ajusta a partida quando alguém sai no meio. Com `removePlayer`, apaga o
 * jogador na MESMA transação: entre ajustar o turno e apagar, nenhuma outra
 * ação enxerga um estado pela metade.
 *
 * O ajuste roda ANTES de apagar porque o delete leva junto Assignment, Clue,
 * Answer e votos do jogador.
 */
export async function handlePlayerLeftGame(
  gameId: string,
  departedPlayerId: string,
  { removePlayer = false }: { removePlayer?: boolean } = {},
) {
  await withGameLock(gameId, async (tx, game) => {
    if (!game.endedAt) await reconcileDeparture(tx, game, departedPlayerId)
    if (removePlayer) await tx.player.deleteMany({ where: { id: departedPlayerId } })
  })
}

async function reconcileDeparture(tx: Prisma.TransactionClient, game: LockedGame, departedPlayerId: string) {
  const snap = game.configSnap as Record<string, unknown>
  const mode = getMode(game.modeId)
  const assignments = await tx.assignment.findMany({ where: { gameId: game.id } })
  const departed = assignments.find((a) => a.playerId === departedPlayerId)
  if (!departed) return

  if (mode.defaultImpostors > 0 && !departed.isDealer) {
    // Pego e saiu na hora do palpite: vale como palpite não dado.
    if (game.phase === 'impostorGuess') {
      if (((snap.guesserId as string | undefined) ?? departedPlayerId) === departedPlayerId && departed.role === 'impostor') {
        await revealGame(tx, game.id)
      }
      return
    }

    // Sem impostor não há quem caçar, e com dois jogadores não há o que
    // descobrir: anula, em vez de dar a vitória a quem foi embora.
    const remaining = assignments.filter((a) => a.playerId !== departedPlayerId && !a.isDealer)
    const impostorsLeft = remaining.some((a) => a.role === 'impostor')
    if (!impostorsLeft || remaining.length < MIN_PLAYERS_WITH_IMPOSTOR) {
      await revealGame(
        tx,
        game.id,
        impostorsLeft ? 'Ficou pouca gente pra continuar' : 'O impostor saiu da sala',
      )
      return
    }
  }

  if (game.phase === 'clueGiving') {
    const turnOrder = (snap.turnOrder as string[] | undefined) ?? []
    if (!turnOrder.includes(departedPlayerId)) return
    const index = turnIndexOf(snap, await tx.clue.count({ where: { gameId: game.id } }))
    const nextOrder = [
      ...turnOrder.slice(0, index),
      ...turnOrder.slice(index).filter((id) => id !== departedPlayerId),
    ]
    const finished = index >= nextOrder.length
    const wasTheirTurn = turnOrder[index] === departedPlayerId
    await tx.game.update({
      where: { id: game.id },
      data: {
        configSnap: j({
          ...snap,
          turnOrder: nextOrder,
          turnIndex: index,
          ...(finished ? { turnExpiresAt: undefined } : wasTheirTurn ? { turnExpiresAt: freshTurnDeadline(snap) } : {}),
        }),
        ...(finished ? { phase: 'discussion' } : {}),
      },
    })
    return
  }

  // Cada modo ajusta o próprio estado (ADR-004): o engine não conhece o shape.
  if (mode.onPlayerLeft) {
    const helpers = buildRuntimeHelpers(game.id, snap, tx)
    await mode.onPlayerLeft({ gameId: game.id, departedPlayerId, phase: game.phase, ...helpers })
  }
}

// ─── Dica ─────────────────────────────────────────────────────────────────────

export async function submitClue(gameId: string, playerId: string, text: string) {
  return withGameLock(gameId, async (tx, game) => {
    if (game.phase !== 'clueGiving') throw new Error('Não é fase de dicas')
    const snap = game.configSnap as Record<string, unknown>
    const index = turnIndexOf(snap, await tx.clue.count({ where: { gameId } }))
    if ((snap.turnOrder as string[])[index] !== playerId) throw new Error('Não é a sua vez')
    return closeTurn(tx, game, text.trim())
  })
}

// ─── Avanço de fase ───────────────────────────────────────────────────────────

const VOTING_MS = 30_000
const IMPOSTOR_GUESS_MS = 60_000

const phaseFlow: Record<string, string> = {
  clueGiving: 'discussion', // host pode encerrar dicas antes do tempo
  discussion: 'voting',
  voting: 'reveal',         // host pode forçar fechamento da votação
  impostorGuess: 'reveal',
}

/** Fases que um modo encerra com ação própria em vez da transição genérica. */
const modePhaseExit: Record<string, { action: string; next: string }> = {
  'who-am-i:discussion': { action: 'resolveReveal', next: 'reveal' },
  'who-knows-you:teamAssign': { action: 'confirmTeams', next: 'teamAnswering' },
}

/**
 * `fromPhase` é a fase que o host estava vendo ao tocar. Se a partida já saiu
 * dela (segundo toque, ou o relógio chegou antes), não faz nada: sem isso, o
 * toque repetido pulava a votação inteira.
 */
export async function advancePhase(gameId: string, hostPlayerId: string, fromPhase?: string): Promise<string> {
  return withGameLock(gameId, async (tx, game) => {
    assertHost(game, hostPlayerId, 'Apenas o host pode avançar a fase')
    if (fromPhase && fromPhase !== game.phase) return game.phase

    const exit = modePhaseExit[`${game.modeId}:${game.phase}`]
    if (exit) {
      await runModeAction(tx, game, hostPlayerId, exit.action)
      return exit.next
    }

    const next = phaseFlow[game.phase]
    if (!next) throw new Error(`Não é possível avançar a partir de: ${game.phase}`)
    if (game.phase === 'voting') return closeVoting(tx, game)
    if (next === 'reveal') return revealGame(tx, gameId)

    const snap = game.configSnap as Record<string, unknown>
    await tx.game.update({
      where: { id: gameId },
      data: {
        phase: next,
        configSnap: j({
          ...snap,
          turnExpiresAt: undefined,
          ...(next === 'voting' ? { votingExpiresAt: Date.now() + VOTING_MS } : {}),
        }),
      },
    })
    return next
  })
}

/** Apura a votação. Na regra "Última chance", só abre o palpite se um impostor
 *  foi mesmo o mais votado, e só ele pode palpitar. */
async function closeVoting(
  tx: Prisma.TransactionClient,
  game: LockedGame,
): Promise<'reveal' | 'voting' | 'impostorGuess'> {
  const snap = game.configSnap as Record<string, unknown>
  if (snap.winRule === 'IMPOSTOR_VOTED_BUT_GUESSES_WINS') {
    const votes = await tx.vote.findMany({ where: { gameId: game.id }, select: { voterId: true, targetId: true } })
    const eliminated = topVoted(votes)
    const target = eliminated
      ? await tx.assignment.findUnique({ where: { gameId_playerId: { gameId: game.id, playerId: eliminated } } })
      : null
    if (target?.role === 'impostor') {
      await tx.game.update({
        where: { id: game.id },
        data: {
          phase: 'impostorGuess',
          configSnap: j({
            ...snap,
            votingExpiresAt: undefined,
            guesserId: eliminated,
            guessExpiresAt: Date.now() + IMPOSTOR_GUESS_MS,
          }),
        },
      })
      return 'impostorGuess'
    }
  }
  return revealGame(tx, game.id)
}

// ─── Pular turno (host) ───────────────────────────────────────────────────────

/** `expectedTurn` é o turno que o host via: se já passou, não pula o seguinte. */
export async function skipTurn(gameId: string, hostPlayerId: string, expectedTurn?: number) {
  return withGameLock(gameId, async (tx, game) => {
    assertHost(game, hostPlayerId, 'Apenas o host pode pular turno')
    if (game.phase !== 'clueGiving') throw new Error('Não é fase de dicas')
    const snap = game.configSnap as Record<string, unknown>
    const index = turnIndexOf(snap, await tx.clue.count({ where: { gameId } }))
    if (expectedTurn !== undefined && expectedTurn !== index) return { phaseChanged: null }
    const { phaseChanged } = await closeTurn(tx, game, '—')
    return { phaseChanged }
  })
}

// ─── Expiração de timers ──────────────────────────────────────────────────────
// A Vercel não mantém processo em segundo plano: quem aplica o prazo vencido é
// o próximo poll de QUALQUER jogador. Conferir o prazo e aplicar a transição
// acontecem na mesma transação. Antes o prazo era limpo primeiro, e uma queda
// no meio deixava a partida sem relógio e sem transição.

const deadlineOfPhase: Record<string, string> = {
  voting: 'votingExpiresAt',
  impostorGuess: 'guessExpiresAt',
  clueGiving: 'turnExpiresAt',
  answering: 'turnExpiresAt',
  cardVoting: 'turnExpiresAt',
  clueMarked: 'turnExpiresAt',
  clueContest: 'turnExpiresAt',
  stopWrite: 'turnExpiresAt',
  stopCollect: 'turnExpiresAt',
  leilaoBid: 'turnExpiresAt',
  leilaoClue: 'turnExpiresAt',
}

function isExpired(phase: string, snap: Record<string, unknown>): boolean {
  const deadline = snap[deadlineOfPhase[phase] ?? '']
  return typeof deadline === 'number' && Date.now() >= deadline
}

export async function resolveExpiredTimers(gameId: string): Promise<void> {
  // Filtro barato, sem trava: na maioria dos polls nada venceu.
  const peek = await prisma.game.findUnique({
    where: { id: gameId },
    select: { phase: true, endedAt: true, configSnap: true },
  })
  if (!peek || peek.endedAt || !isExpired(peek.phase, peek.configSnap as Record<string, unknown>)) return

  await withGameLock(gameId, async (tx, game) => {
    // Reconfere já com a trava: outro poll pode ter resolvido antes.
    const snap = game.configSnap as Record<string, unknown>
    if (game.endedAt || !isExpired(game.phase, snap)) return

    if (game.phase === 'voting') await closeVoting(tx, game)
    else if (game.phase === 'impostorGuess') await revealGame(tx, gameId)
    else if (game.phase === 'clueGiving') await closeTurn(tx, game, '—')
    else if (deadlineOfPhase[game.phase] === 'turnExpiresAt') {
      const cleared = { ...snap }
      delete cleared.turnExpiresAt
      await tx.game.update({ where: { id: gameId }, data: { configSnap: j(cleared) } })
      if (getMode(game.modeId).actions?.skipPendingAnswers) {
        await runModeAction(tx, { ...game, configSnap: cleared }, '', 'skipPendingAnswers')
      }
    }
  })
}

// ─── Voto ─────────────────────────────────────────────────────────────────────

export async function submitVote(gameId: string, voterId: string, targetId: string) {
  return withGameLock(gameId, async (tx, game) => {
    if (game.phase !== 'voting') throw new Error('Não é fase de votação')
    if (voterId === targetId) throw new Error('Você não pode votar em si mesmo')

    // Nunca confiar que voterId/targetId participam DESTE jogo: qualquer
    // jogador logado poderia votar numa partida alheia direto pela API.
    const assignments = await tx.assignment.findMany({
      where: { gameId, playerId: { in: [voterId, targetId] }, isDealer: false },
      select: { playerId: true },
    })
    const ids = new Set(assignments.map((a) => a.playerId))
    if (!ids.has(voterId)) throw new Error('Você não pode votar nesta partida')
    if (!ids.has(targetId)) throw new Error('Alvo de voto inválido')

    await tx.vote.upsert({
      where: { gameId_voterId_phase: { gameId, voterId, phase: game.phase } },
      update: { targetId },
      create: { gameId, voterId, targetId, phase: game.phase },
    })
    return { phaseChanged: null }
  })
}

// ─── Ações dos modos ──────────────────────────────────────────────────────────
// A regra de cada uma mora em lib/game/modes/*.ts (ADR-004). Aqui só trava,
// confere host quando preciso e despacha.

export function submitAnswer(gameId: string, playerId: string, text: string) {
  return dispatchAction<{ ok: true; phaseChanged: 'reveal' | null }>(gameId, playerId, 'submitAnswer', { text })
}

export function submitChallenge(gameId: string, challengerId: string) {
  return dispatchAction<{ phaseChanged: 'reveal' | null }>(gameId, challengerId, 'submitChallenge')
}

export function submitTeamAnswer(gameId: string, playerId: string, value: string) {
  return dispatchAction<{ phaseChanged: 'roundReveal' | null }>(gameId, playerId, 'submitTeamAnswer', { value })
}

/** Em que passo da revelação a partida está (rodada e carta), seja qual for o modo. */
function revealKeyOf(game: { phase: string; configSnap: unknown }): string {
  const s = game.configSnap as Record<string, unknown>
  const round = s.qsmCurrentRoundIndex ?? s.currentRoundIndex ?? s.oncaRoundIndex ?? s.fiadaRoundIndex ?? s.medidaRound ?? s.rankRound ?? s.stopRound ?? (s.leilaoHistory as unknown[] | undefined)?.length ?? 0
  return `${game.phase}:${round}:${s.qsmRevealStep ?? s.revealStep ?? 0}`
}

/** `fromKey` é o passo que o host estava vendo: um segundo toque atrasado não
 *  revela a carta seguinte nem pula o resultado da rodada. */
export function advanceReveal(gameId: string, hostPlayerId: string, fromKey?: string) {
  return withGameLock(gameId, async (tx, game): Promise<{ phaseChanged: string | null }> => {
    assertHost(game, hostPlayerId, 'Apenas o host pode revelar')
    if (fromKey !== undefined && fromKey !== revealKeyOf(game)) return { phaseChanged: null }
    return runModeAction(tx, game, hostPlayerId, 'advanceReveal')
  })
}

export function skipPendingAnswers(gameId: string, hostPlayerId: string) {
  return dispatchAction<{ phaseChanged: 'roundReveal' | null }>(
    gameId, hostPlayerId, 'skipPendingAnswers', {}, 'Apenas o host pode pular',
  )
}

export function submitGuess(gameId: string, playerId: string, value: number) {
  return dispatchAction<{ phaseChanged: 'betting' | 'roundReveal' | null }>(gameId, playerId, 'submitGuess', { value })
}

export function submitBet(gameId: string, playerId: string, targetPlayerId: string, amount: number) {
  return dispatchAction<{ phaseChanged: 'roundReveal' | null }>(gameId, playerId, 'submitBet', { targetPlayerId, amount })
}

export function submitCardVote(gameId: string, playerId: string, targetId: string, ballot: string) {
  return dispatchAction<{ phaseChanged: string | null }>(gameId, playerId, 'submitCardVote', { targetId, ballot })
}

/** Todas as jogadas do Pistas passam por aqui: `move` diz qual (ver modes/pistas.ts). */
export function playPistas(gameId: string, playerId: string, args: { move: string; moment: string } & Record<string, unknown>) {
  return dispatchAction<PistasResult>(gameId, playerId, 'playPistas', args)
}

export function getMyPistas(gameId: string, playerId: string) {
  return readModeState<PistasPrivate>(gameId, playerId, 'getMyPistas')
}

/** Todas as jogadas da Conversa Fiada passam por aqui (ver modes/conversa-fiada.ts). */
export function playFiada(gameId: string, playerId: string, args: { move: string; moment: string } & Record<string, unknown>) {
  return dispatchAction<{ phaseChanged: string | null }>(gameId, playerId, 'playFiada', args)
}

export function getMyFiada(gameId: string, playerId: string) {
  return readModeState<FiadaPrivate>(gameId, playerId, 'getMyFiada')
}

/** Todas as jogadas do Na Medida: `move` diz qual (ver modes/na-medida.ts). */
export function playMedida(gameId: string, playerId: string, args: { move: string; moment: string } & Record<string, unknown>) {
  return dispatchAction<MedidaResult>(gameId, playerId, 'playMedida', args)
}

export function getMyMedida(gameId: string, playerId: string) {
  return readModeState<MedidaPrivate>(gameId, playerId, 'getMyMedida')
}

/** Todas as jogadas do Ranking Maluco: `move` diz qual (ver modes/ranking-maluco.ts). */
export function playRank(gameId: string, playerId: string, args: { move: string; moment: string } & Record<string, unknown>) {
  return dispatchAction<RankResult>(gameId, playerId, 'playRank', args)
}

/** Todas as jogadas do Stop: `move` diz qual (ver modes/stop.ts). */
export function playStop(gameId: string, playerId: string, args: { move: string; moment: string } & Record<string, unknown>) {
  return dispatchAction<StopResult>(gameId, playerId, 'playStop', args)
}

export function getMyStop(gameId: string, playerId: string) {
  return readModeState<StopPrivate>(gameId, playerId, 'getMyStop')
}

/** Todas as jogadas do Quem Dá Menos: `move` diz qual (ver modes/quem-da-menos.ts). */
export function playLeilao(gameId: string, playerId: string, args: { move: string; moment: string } & Record<string, unknown>) {
  return dispatchAction<LeilaoMoveResult>(gameId, playerId, 'playLeilao', args)
}

export function getMyLeilao(gameId: string, playerId: string) {
  return readModeState<LeilaoPrivate>(gameId, playerId, 'getMyLeilao')
}

export function getMyRank(gameId: string, playerId: string) {
  return readModeState<RankPrivate>(gameId, playerId, 'getMyRank')
}

export function getMyCard(gameId: string, playerId: string) {
  return readModeState<unknown>(gameId, playerId, 'getMyCard')
}

export function switchTeam(gameId: string, playerId: string, teamId: string) {
  return dispatchAction<void>(gameId, playerId, 'switchTeam', { teamId })
}

export function renameTeam(gameId: string, playerId: string, teamId: string, name: string) {
  return dispatchAction<void>(gameId, playerId, 'renameTeam', { teamId, name })
}

export function submitCharacterWrite(gameId: string, writerId: string, character: string) {
  return dispatchAction<{ phaseChanged: 'discussion' | null }>(gameId, writerId, 'submitCharacterWrite', { character })
}

export function skipPendingCharacterWrites(gameId: string, hostPlayerId: string) {
  return dispatchAction<{ phaseChanged: 'discussion' | null }>(
    gameId, hostPlayerId, 'skipPendingCharacterWrites', {}, 'Apenas o host pode pular',
  )
}

export function submitCharacterVote(gameId: string, voterId: string, candidateIndex: number) {
  return dispatchAction<{ phaseChanged: 'discussion' | null }>(gameId, voterId, 'submitCharacterVote', { candidateIndex })
}

export function submitCharacterGuess(gameId: string, playerId: string, guess: string) {
  return dispatchAction<{ correct: boolean; alreadySolved: boolean; attempts?: number; phaseChanged?: 'reveal' }>(
    gameId, playerId, 'submitCharacterGuess', { guess },
  )
}

export function getWhoAmIState(gameId: string, playerId: string) {
  return readModeState<unknown>(gameId, playerId, 'getWhoAmIState')
}

export async function getOthersCharacters(gameId: string, playerId: string) {
  return (await readModeState<{ others: unknown[] }>(gameId, playerId, 'getOthersCharacters')).others
}

export function getGuessStatus(gameId: string, playerId: string) {
  return readModeState<unknown>(gameId, playerId, 'getGuessStatus')
}

// ─── Palpite do impostor (regra B) ────────────────────────────────────────────

export async function submitImpostorGuess(gameId: string, impostorId: string, guess: string) {
  return withGameLock(gameId, async (tx, game) => {
    if (game.phase !== 'impostorGuess') throw new Error('Não é fase de palpite')
    const snap = game.configSnap as Record<string, unknown>
    const assignment = await tx.assignment.findUnique({
      where: { gameId_playerId: { gameId, playerId: impostorId } },
    })
    const guesserId = (snap.guesserId as string | undefined) ?? impostorId
    if (assignment?.role !== 'impostor' || guesserId !== impostorId) {
      throw new Error('Apenas o impostor eliminado pode palpitar')
    }
    await tx.game.update({
      where: { id: gameId },
      data: { configSnap: j({ ...snap, impostorGuess: guess.trim() }) },
    })
    await revealGame(tx, gameId)
    return { phaseChanged: 'reveal' as const }
  })
}

// ─── Reveal ───────────────────────────────────────────────────────────────────

// Regra D (revota): quantas vezes tenta desempatar antes de aplicar o
// desfecho padrão ("empate após revoto — impostor vence", ver win-rules).
// Sem esse teto, um grupo empatando sempre ficaria preso votando pra sempre.
const MAX_REVOTES = 2

/** Apura e encerra. Com `voidReason`, encerra sem vencedor (partida anulada). */
async function revealGame(
  tx: Prisma.TransactionClient,
  gameId: string,
  voidReason?: string,
): Promise<'reveal' | 'voting'> {
  const game = await tx.game.findUnique({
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
  if (winRule === 'TIE_REVOTE' && !voidReason) {
    const votes = game.votes.map((v) => ({ voterId: v.voterId, targetId: v.targetId }))
    const eliminated = topVoted(votes)
    const revoteCount = (snap.revoteCount as number | undefined) ?? 0
    if (eliminated === null && revoteCount < MAX_REVOTES) {
      await tx.vote.deleteMany({ where: { gameId, phase: game.phase } })
      await tx.game.update({
        where: { id: gameId },
        data: {
          phase: 'voting',
          configSnap: j({ ...snap, revoteCount: revoteCount + 1, votingExpiresAt: Date.now() + VOTING_MS }),
        },
      })
      return 'voting'
    }
  }

  // Busca a palavra correta para validar palpite da regra B
  const civilianSecret = game.assignments.find((a) => a.role === 'civilian')?.secret as Record<
    string,
    unknown
  > | null
  const correctWord = (civilianSecret?.word as string) ?? ''

  const result: GameResult = voidReason ? {
    winner: 'none',
    impostorIds: game.assignments.filter((a) => a.role === 'impostor').map((a) => a.playerId),
    eliminatedId: null,
    reason: `${voidReason} — partida anulada`,
  } : resolveWinRule({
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

  await tx.game.update({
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
