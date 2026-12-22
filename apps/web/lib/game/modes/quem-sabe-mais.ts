import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext,
} from '../types'
import { drawQuestions, quemSabeMaisLibrary, type QuemSabeMaisQuestion } from '../content/library/quem-sabe-mais'

/** Moedas por colocação (1º/2º/3º) — quem estourou ou ficou fora do pódio não
 * pontua. Fácil de ajustar depois; não é exposto como config no lobby na v1. */
export const PLACEMENT_COINS = [5, 3, 1]

// Todas as chaves de configSnap deste modo usam o prefixo `qsm` — getPublicGameState
// (lib/game/engine/index.ts) já tem blocos genéricos pra who-knows-you que leem
// `currentRoundIndex`/`revealOrder`/`revealStep`/`currentRoundResult`/`roundHistory`/
// `departedPlayerIds`/`playerCoins`/etc. incondicionalmente pra QUALQUER modo — usar
// os mesmos nomes aqui quebraria aquele bloco (shape incompatível) e/ou vazaria dado
// (ver bug real encontrado durante o desenvolvimento: currentRoundResult.teamResults
// undefined ao rodar getPublicGameState numa partida deste modo). Nomes com prefixo
// evitam a colisão de vez, sem precisar tocar no bloco do who-knows-you.

function rotateArray<T>(arr: T[], startIndex: number): T[] {
  const n = arr.length
  if (n === 0) return arr
  const s = ((startIndex % n) + n) % n
  return [...arr.slice(s), ...arr.slice(0, s)]
}

interface RoundPlayerResult {
  playerId: string
  guess: number | null
  qualified: boolean
  place: number | null
  coins: number
}

interface RoundResult {
  questionId: string
  questionText: string
  answer: number
  unit?: string
  playerResults: RoundPlayerResult[]
  bets?: { bettorId: string; targetPlayerId: string; amount: number; correct: boolean }[]
}

/**
 * Rankeia os palpites de uma rodada: só entram no ranking `guess <= answer`
 * (estourar desqualifica, mesmo que por pouco). Ranking "denso" — jogadores
 * empatados na mesma distância dividem a mesma colocação, e o próximo grupo
 * distinto ocupa a colocação seguinte (não pula números).
 */
export function rankRound(
  activePlayerIds: string[],
  pending: Record<string, number>,
  answer: number,
): RoundPlayerResult[] {
  const results: RoundPlayerResult[] = activePlayerIds.map((playerId) => {
    const guess = pending[playerId] ?? null
    const qualified = guess !== null && guess <= answer
    return { playerId, guess, qualified, place: null, coins: 0 }
  })

  const qualified = results.filter((r) => r.qualified)
  const distances = [...new Set(qualified.map((r) => Math.abs(answer - (r.guess as number))))].sort((a, b) => a - b)

  for (const r of qualified) {
    const dist = Math.abs(answer - (r.guess as number))
    const place = distances.indexOf(dist) + 1
    r.place = place
    r.coins = place <= PLACEMENT_COINS.length ? PLACEMENT_COINS[place - 1] : 0
  }

  return results
}

/**
 * Rankeia os palpites de uma rodada pela regra "mais perto/mais longe":
 * não existe desqualificação por estourar — todo mundo que enviou palpite
 * conta, e a distância (pra mais ou pra menos) é o que importa. Quem tem a
 * MENOR distância ganha +1 (todos os empatados no mínimo, se houver
 * empate); quem tem a MAIOR distância perde -1 (idem, todos empatados no
 * máximo). Caso especial: se todo mundo que jogou está empatado na mesma
 * distância (mínimo == máximo), ninguém ganha nem perde — vira 0 líquido
 * pra evitar dar +1 E -1 pro mesmo grupo de gente.
 */
export function rankRoundClosestFarthest(
  activePlayerIds: string[],
  pending: Record<string, number>,
  answer: number,
): RoundPlayerResult[] {
  const results: RoundPlayerResult[] = activePlayerIds.map((playerId) => {
    const guess = pending[playerId] ?? null
    const qualified = guess !== null
    return { playerId, guess, qualified, place: null, coins: 0 }
  })

  const withGuess = results.filter((r) => r.guess !== null)
  if (withGuess.length === 0) return results

  const distances = withGuess.map((r) => Math.abs(answer - (r.guess as number)))
  const minDist = Math.min(...distances)
  const maxDist = Math.max(...distances)

  if (minDist === maxDist) return results // todo mundo empatado — net zero

  for (const r of withGuess) {
    const dist = Math.abs(answer - (r.guess as number))
    if (dist === minDist) r.coins = 1
    else if (dist === maxDist) r.coins = -1
  }

  return results
}

/** Fecha a rodada corrente (guessing ou, na última rodada, depois de betting):
 * calcula ranking/moedas, atualiza qsmPlayerCoins e abre a revelação
 * encenada (jogador a jogador), mas mantém o resultado oculto até
 * `qsmRevealStep` avançar. */
function closeRound(
  snap: Record<string, unknown>,
  question: QuemSabeMaisQuestion,
  pending: Record<string, number>,
  activePlayerIds: string[],
  bets?: { bettorId: string; targetPlayerId: string; amount: number }[],
): Record<string, unknown> {
  const scoringMode = snap.qsmScoringMode === 'closest-farthest' ? 'closest-farthest' : 'coins'
  const playerResults = scoringMode === 'closest-farthest'
    ? rankRoundClosestFarthest(activePlayerIds, pending, question.answer)
    : rankRound(activePlayerIds, pending, question.answer)
  const qsmPlayerCoins = { ...((snap.qsmPlayerCoins as Record<string, number>) ?? {}) }
  for (const r of playerResults) qsmPlayerCoins[r.playerId] = (qsmPlayerCoins[r.playerId] ?? 0) + r.coins

  const winnerIds = new Set(playerResults.filter((r) => r.qualified && r.place === 1).map((r) => r.playerId))

  const resolvedBets = bets
    ? bets.map((b) => {
        const correct = winnerIds.has(b.targetPlayerId)
        if (correct) qsmPlayerCoins[b.bettorId] = (qsmPlayerCoins[b.bettorId] ?? 0) + b.amount
        else qsmPlayerCoins[b.bettorId] = (qsmPlayerCoins[b.bettorId] ?? 0) - b.amount
        return { ...b, correct }
      })
    : undefined

  const roundResult: RoundResult = {
    questionId: question.id,
    questionText: question.question,
    answer: question.answer,
    unit: question.unit,
    playerResults,
    ...(resolvedBets ? { bets: resolvedBets } : {}),
  }

  const qsmRevealStartIndex = (snap.qsmRevealStartIndex as number) ?? 0
  const qsmRevealOrder = rotateArray(activePlayerIds, qsmRevealStartIndex)

  // IMPORTANTE: `roundResult` (que carrega a resposta certa) só entra em
  // `qsmRoundHistory` depois que a revelação inteira desta rodada terminar
  // (ver advanceReveal) — nunca aqui, senão a resposta vazaria via
  // getPublicGameState antes da hora, mesmo estando "oculta" em qsmCurrentRoundResult.
  return {
    ...snap,
    qsmPlayerCoins,
    qsmPendingGuesses: {},
    qsmPendingBets: {},
    qsmCurrentRoundResult: roundResult,
    qsmRevealOrder,
    qsmRevealStep: 0,
    qsmCurrentAnswer: null,
  }
}

function activePlayers(snap: Record<string, unknown>): string[] {
  const qsmPlayerCoins = (snap.qsmPlayerCoins as Record<string, number>) ?? {}
  const departed = new Set((snap.qsmDepartedPlayerIds as string[] | undefined) ?? [])
  return Object.keys(qsmPlayerCoins).filter((id) => !departed.has(id))
}

function currentQuestion(snap: Record<string, unknown>): QuemSabeMaisQuestion {
  const qsmRoundQuestions = (snap.qsmRoundQuestions as QuemSabeMaisQuestion[]) ?? []
  const qsmCurrentRoundIndex = (snap.qsmCurrentRoundIndex as number) ?? 0
  const question = qsmRoundQuestions[qsmCurrentRoundIndex]
  if (!question) throw new Error('Rodada inválida')
  return question
}

function isLastRound(snap: Record<string, unknown>): boolean {
  const qsmCurrentRoundIndex = (snap.qsmCurrentRoundIndex as number) ?? 0
  const qsmRoundCount = (snap.qsmRoundCount as number) ?? 0
  return qsmCurrentRoundIndex === qsmRoundCount - 1
}

async function finishGuessing(
  ctx: ModeActionContext,
  pending: Record<string, number>,
): Promise<{ phaseChanged: 'betting' | 'roundReveal' }> {
  const { snap } = ctx
  const question = currentQuestion(snap)
  const active = activePlayers(snap)

  // Regra "mais perto/mais longe" não tem fase de aposta — nem na rodada
  // final. Toda rodada, inclusive a última, fecha direto pra roundReveal,
  // igual ao caminho de uma rodada não-final de hoje.
  if (isLastRound(snap) && snap.qsmScoringMode !== 'closest-farthest') {
    // Aposta acontece DEPOIS que os palpites já estão travados, mas ANTES da
    // revelação — guarda os palpites pendentes pra resolver a rodada só
    // quando as apostas também estiverem fechadas (ver submitBet/skipPendingAnswers).
    await ctx.updateSnap({ qsmPendingGuesses: pending })
    await ctx.updatePhase('betting')
    return { phaseChanged: 'betting' }
  }

  const nextSnap = closeRound(snap, question, pending, active)
  await ctx.updateSnap(nextSnap)
  await ctx.updatePhase('roundReveal')
  return { phaseChanged: 'roundReveal' }
}

async function submitGuess(ctx: ModeActionContext): Promise<{ phaseChanged: 'betting' | 'roundReveal' | null }> {
  if (ctx.phase !== 'answering') throw new Error('Não é fase de palpites')
  const { playerId, snap } = ctx
  const raw = ctx.args.value
  const value = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(value)) throw new Error('Palpite inválido')

  const assignment = await ctx.findAssignment(playerId)
  if (!assignment) throw new Error('Jogador não participa deste jogo')

  const pending = { ...((snap.qsmPendingGuesses as Record<string, number>) ?? {}) }
  if (pending[playerId] !== undefined) throw new Error('Você já enviou seu palpite nesta rodada')
  pending[playerId] = value

  const active = activePlayers(snap)
  const complete = active.every((id) => pending[id] !== undefined)

  if (!complete) {
    await ctx.updateSnap({ qsmPendingGuesses: pending })
    return { phaseChanged: null }
  }

  return finishGuessing(ctx, pending)
}

async function submitBet(ctx: ModeActionContext): Promise<{ phaseChanged: 'roundReveal' | null }> {
  if (ctx.phase !== 'betting') throw new Error('Não é fase de apostas')
  const { playerId, snap } = ctx
  const targetPlayerId = String(ctx.args.targetPlayerId ?? '')
  const amountRaw = ctx.args.amount
  const amount = typeof amountRaw === 'number' ? amountRaw : Number(amountRaw)
  if (!Number.isFinite(amount) || amount < 0 || !Number.isInteger(amount)) throw new Error('Valor de aposta inválido')

  const active = activePlayers(snap)
  if (!active.includes(playerId)) throw new Error('Jogador não participa deste jogo')
  if (!active.includes(targetPlayerId)) throw new Error('Jogador-alvo inválido')

  const qsmPlayerCoins = (snap.qsmPlayerCoins as Record<string, number>) ?? {}
  const balance = qsmPlayerCoins[playerId] ?? 0
  if (amount > balance) throw new Error('Aposta maior que seu saldo de moedas')

  const pendingBets = { ...((snap.qsmPendingBets as Record<string, { targetPlayerId: string; amount: number }>) ?? {}) }
  if (pendingBets[playerId] !== undefined) throw new Error('Você já apostou nesta rodada')
  pendingBets[playerId] = { targetPlayerId, amount }

  const complete = active.every((id) => pendingBets[id] !== undefined)
  if (!complete) {
    await ctx.updateSnap({ qsmPendingBets: pendingBets })
    return { phaseChanged: null }
  }

  return closeBettingRound(ctx, pendingBets)
}

async function closeBettingRound(
  ctx: ModeActionContext,
  pendingBets: Record<string, { targetPlayerId: string; amount: number }>,
): Promise<{ phaseChanged: 'roundReveal' }> {
  const { snap } = ctx
  const question = currentQuestion(snap)
  const active = activePlayers(snap)
  const pendingGuesses = (snap.qsmPendingGuesses as Record<string, number>) ?? {}
  const bets = Object.entries(pendingBets).map(([bettorId, b]) => ({
    bettorId, targetPlayerId: b.targetPlayerId, amount: b.amount,
  }))

  const nextSnap = closeRound(snap, question, pendingGuesses, active, bets)
  await ctx.updateSnap(nextSnap)
  await ctx.updatePhase('roundReveal')
  return { phaseChanged: 'roundReveal' }
}

/** Host força o fechamento da rodada pendente (palpites ou apostas, o que
 * estiver aberto), tratando quem não agiu como desqualificado/sem aposta. */
async function skipPendingAnswers(ctx: ModeActionContext): Promise<{ phaseChanged: 'betting' | 'roundReveal' | null }> {
  const { snap } = ctx
  const active = activePlayers(snap)

  if (ctx.phase === 'answering') {
    const pending = { ...((snap.qsmPendingGuesses as Record<string, number>) ?? {}) }
    const missing = active.filter((id) => pending[id] === undefined)
    if (missing.length === 0) throw new Error('Todo mundo já enviou o palpite')
    // Quem não respondeu fica sem `guess` (undefined não entra em `pending`,
    // e rankRound trata ausência como desqualificado automaticamente).
    return finishGuessing(ctx, pending)
  }

  if (ctx.phase === 'betting') {
    const pendingBets = { ...((snap.qsmPendingBets as Record<string, { targetPlayerId: string; amount: number }>) ?? {}) }
    const missing = active.filter((id) => pendingBets[id] === undefined)
    if (missing.length === 0) throw new Error('Todo mundo já apostou')
    return closeBettingRound(ctx, pendingBets)
  }

  throw new Error('Não há nada pendente para pular')
}

/** Host avança a revelação encenada, um jogador por vez. Ao esgotar: se há
 * próxima rodada, phase volta pra 'answering' (com o novo `qsmCurrentAnswer`
 * armado); senão, encerra a partida via finalizeReveal(). */
async function advanceReveal(ctx: ModeActionContext): Promise<{ phaseChanged: 'roundReveal' | 'answering' | 'reveal' | null }> {
  if (ctx.phase !== 'roundReveal') throw new Error('Não é fase de revelação')
  const snap = ctx.snap
  const qsmRevealOrder = (snap.qsmRevealOrder as string[] | null) ?? []
  const qsmRevealStep = (snap.qsmRevealStep as number) ?? 0

  if (qsmRevealStep < qsmRevealOrder.length) {
    await ctx.updateSnap({ qsmRevealStep: qsmRevealStep + 1 })
    return { phaseChanged: null }
  }

  // Todo mundo já revelado nesta rodada: só agora o resultado completo (com
  // a resposta certa) entra em qsmRoundHistory.
  const qsmCurrentRoundResult = snap.qsmCurrentRoundResult as RoundResult | null
  const qsmRoundHistory = qsmCurrentRoundResult
    ? [...((snap.qsmRoundHistory as unknown[]) ?? []), qsmCurrentRoundResult]
    : ((snap.qsmRoundHistory as unknown[]) ?? [])

  const qsmCurrentRoundIndex = ((snap.qsmCurrentRoundIndex as number) ?? 0) + 1
  const qsmRoundCount = (snap.qsmRoundCount as number) ?? 0
  const qsmRevealStartIndex = qsmRevealOrder.length > 0 ? (((snap.qsmRevealStartIndex as number) ?? 0) + 1) % qsmRevealOrder.length : 0

  const nextSnapPatch: Record<string, unknown> = {
    qsmCurrentRoundIndex,
    qsmRevealStartIndex,
    qsmCurrentRoundResult: null,
    qsmRevealOrder: null,
    qsmRevealStep: 0,
    qsmRoundHistory,
  }

  if (qsmCurrentRoundIndex >= qsmRoundCount) {
    await ctx.updateSnap(nextSnapPatch)
    await ctx.finalizeReveal()
    return { phaseChanged: 'reveal' }
  }

  const qsmRoundQuestions = (snap.qsmRoundQuestions as QuemSabeMaisQuestion[]) ?? []
  nextSnapPatch.qsmCurrentAnswer = qsmRoundQuestions[qsmCurrentRoundIndex]?.answer ?? null

  // turnExpiresAt precisa entrar NESTA mesma escrita, junto da pergunta nova
  // — nunca numa chamada separada depois. updateSnap/updatePhase são dois
  // `UPDATE`s sequenciais (sem transação); se o timer fosse gravado só depois
  // que a fase já virou 'answering', existiria uma janela real em que a fase
  // já é 'answering' mas configSnap.turnExpiresAt ainda é o valor (já
  // vencido) da rodada ANTERIOR. Qualquer poll de qualquer jogador durante
  // essa janela dispara resolveExpiredTimers, que vê o prazo "vencido" e
  // fecha a rodada nova instantaneamente, antes de alguém conseguir
  // responder — bug real já visto em produção (rodada nova fechando sozinha,
  // palpite de outros jogadores sumindo, timer aparecendo dessincronizado
  // entre clientes conforme cada um pollava nessa janela).
  const answerTimeSec = snap.answerTimeSec as number | undefined
  if (typeof answerTimeSec === 'number' && answerTimeSec > 0) {
    nextSnapPatch.turnExpiresAt = Date.now() + answerTimeSec * 1000
  } else {
    nextSnapPatch.turnExpiresAt = undefined
  }

  await ctx.updateSnap(nextSnapPatch)
  await ctx.updatePhase('answering')
  return { phaseChanged: 'answering' }
}

/** Quem saiu deixa de ser esperado. Se era quem faltava, a rodada fecha; se
 *  sobrou uma pessoa só, a partida acaba. */
async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const departed = new Set((ctx.snap.qsmDepartedPlayerIds as string[] | undefined) ?? [])
  departed.add(ctx.departedPlayerId)

  const guesses = { ...((ctx.snap.qsmPendingGuesses as Record<string, number>) ?? {}) }
  delete guesses[ctx.departedPlayerId]
  // Aposta em quem saiu é devolvida: a pessoa pode apostar de novo.
  const bets = Object.fromEntries(
    Object.entries((ctx.snap.qsmPendingBets as Record<string, { targetPlayerId: string; amount: number }>) ?? {})
      .filter(([bettorId, b]) => bettorId !== ctx.departedPlayerId && b.targetPlayerId !== ctx.departedPlayerId),
  )
  const patch = { qsmDepartedPlayerIds: [...departed], qsmPendingGuesses: guesses, qsmPendingBets: bets }
  const snap = { ...ctx.snap, ...patch }
  await ctx.updateSnap(patch)

  const active = activePlayers(snap)
  if (active.length < 2) {
    await ctx.finalizeReveal()
    return
  }

  const actionCtx: ModeActionContext = {
    ...ctx, snap, playerId: '', args: {},
  }
  if (ctx.phase === 'answering' && active.every((id) => guesses[id] !== undefined)) {
    await finishGuessing(actionCtx, guesses)
  } else if (ctx.phase === 'betting' && active.every((id) => bets[id] !== undefined)) {
    await closeBettingRound(actionCtx, bets)
  }
}

export const quemSabeMaisMode: GameMode = {
  id: 'quem-sabe-mais',
  name: 'Quem Sabe Mais?',
  description: 'Palpite o valor certo sem estourar. Os mais próximos ganham moedas — aposte tudo na rodada final.',
  minPlayers: 2,
  maxPlayers: 20,
  defaultImpostors: 0,

  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'answering', 'betting', 'roundReveal', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    const rounds = Math.max(1, Number(ctx.config.rounds ?? 5))
    const category = (ctx.config.category as string) || undefined
    const libraryPool = category ? quemSabeMaisLibrary.filter((q) => q.category === category) : quemSabeMaisLibrary

    // Não repete pergunta enquanto a sala estiver jogando este modo: guarda
    // quais ids já saíram em Room.config (sobrevive entre partidas na mesma
    // sala). Se o que resta não for suficiente pra esta partida (categoria
    // ou biblioteca quase esgotada), reinicia o ciclo em vez de travar o
    // início do jogo — melhor repetir de novo depois de dar a volta completa
    // do que não conseguir iniciar.
    const previouslyUsed = (ctx.roomConfig.qsmUsedQuestionIds as string[] | undefined) ?? []
    const excludeIds = libraryPool.length - previouslyUsed.filter((id) => libraryPool.some((q) => q.id === id)).length >= rounds
      ? previouslyUsed
      : []
    // Entre exclusão de sala, prefere perguntas menos usadas GLOBALMENTE
    // (todas as salas) — evita que salas diferentes caiam sempre no mesmo
    // subconjunto "sortudo" do banco (ver ctx.contentUsage).
    const questions = drawQuestions(rounds, excludeIds, ctx.contentUsage, category)
    const qsmScoringMode = ctx.config.qsmScoringMode === 'closest-farthest' ? 'closest-farthest' : 'coins'

    const assignments: RoleAssignment[] = ctx.players.map((p) => ({
      playerId: p.id,
      role: 'player',
      isDealer: false,
      secret: {},
    }))

    return {
      assignments,
      roomConfigPatch: {
        qsmUsedQuestionIds: [...excludeIds, ...questions.map((q) => q.id)],
      },
      contentUsageIds: questions.map((q) => q.id),
      meta: {
        qsmRoundQuestions: questions,
        qsmRoundCount: rounds,
        qsmScoringMode,
        qsmCurrentRoundIndex: 0,
        qsmPlayerCoins: Object.fromEntries(ctx.players.map((p) => [p.id, 0])),
        qsmPendingGuesses: {},
        qsmCurrentAnswer: questions[0]?.answer ?? null,
        qsmRoundHistory: [],
        qsmPendingBets: {},
        qsmDepartedPlayerIds: [],
        qsmRevealStartIndex: 0,
        qsmRevealOrder: null,
        qsmRevealStep: 0,
        qsmCurrentRoundResult: null,
      },
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const playerCoins = (ctx.config.qsmPlayerCoins ?? {}) as Record<string, number>
    const departed = new Set((ctx.config.qsmDepartedPlayerIds as string[] | undefined) ?? [])
    const entries = Object.entries(playerCoins).filter(([id]) => !departed.has(id))
    if (entries.length === 0) {
      return { winner: 'draw', impostorIds: [], eliminatedId: null, reason: 'Ninguém pontuou' }
    }
    const maxCoins = Math.max(...entries.map(([, coins]) => coins))
    const topPlayers = entries.filter(([, coins]) => coins === maxCoins).map(([id]) => id)

    if (topPlayers.length > 1) {
      return {
        winner: 'draw',
        impostorIds: [],
        eliminatedId: null,
        reason: `Empate entre ${topPlayers.length} jogadores com ${maxCoins} moedas`,
      }
    }

    return {
      winner: 'players',
      impostorIds: [],
      eliminatedId: null,
      reason: `${topPlayers[0]} venceu com ${maxCoins} moedas`,
      winnerPlayerIds: [topPlayers[0]],
    }
  },

  actions: { submitGuess, submitBet, advanceReveal, skipPendingAnswers },
  onPlayerLeft,
}
