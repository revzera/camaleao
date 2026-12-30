import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
} from '../types'
import {
  cleanText, isFull, sameAnswer, scoreTheme, STOP_ANSWER_MAX, STOP_COLLECT_MS, STOP_INTRO_MS, STOP_LETTERS, STOP_ROUNDS, STOP_TIMES,
  themesFrom, type StopAnswers, type StopStrikes,
} from './stop-rules'

// Regras: docs/stop.md. Tudo no configSnap leva o prefixo `stop`.
//
// Cada celular guarda o que a pessoa escreve e entrega aos poucos. No STOP, a
// fase `stopCollect` dá uns segundos pra todos entregarem o que faltou. Até a
// conferência, resposta nenhuma sai em publicState: só quantas cada um já tem.

const MIN_ACTIVE = 2
const DEFAULT_ROUNDS = 5
const DEFAULT_TIME = 90

interface StopRound {
  letter: string
  points: Record<string, number>
}

interface StopSnap {
  stopScores: Record<string, number>
  stopDeparted: string[]
  stopThemes: string[]
  stopRound: number
  stopRounds: number
  stopTimeSec: number
  /** As letras da partida, já sorteadas. Nunca sai inteira daqui. */
  stopLetters: string[]
  stopStartsAt: number | null
  stopAnswers: StopAnswers
  /** Quem já entregou a versão final depois do STOP. */
  stopHanded: string[]
  /** Quem gritou. null = acabou o tempo. */
  stopBy: string | null
  stopTheme: number
  stopStrikes: StopStrikes
  stopHistory: StopRound[]
  /** Quantas vezes cada um gritou STOP. */
  stopShouts: Record<string, number>
  turnExpiresAt?: number
}

type Phase = 'stopReady' | 'stopWrite' | 'stopCollect' | 'stopCheck' | 'roundReveal' | 'reveal'
/** `quiet`: nada mudou pra quem está na sala, então não precisa avisar ninguém. */
export type StopResult = { phaseChanged: Phase | null; quiet?: boolean }
type Helpers = ModeRuntimeHelpers & { gameId: string }

/** O que só esta pessoa pode ver. */
export interface StopPrivate {
  answers: string[]
}

const read = (snap: Record<string, unknown>) => snap as unknown as StopSnap
const filledBy = (answers: StopAnswers, id: string) => (answers[id] ?? []).filter(Boolean).length
const NOTHING: StopResult = { phaseChanged: null }
const letterOf = (snap: StopSnap) => snap.stopLetters[snap.stopRound - 1]

function activeIds(snap: StopSnap): string[] {
  const gone = new Set(snap.stopDeparted)
  return Object.keys(snap.stopScores).filter((id) => !gone.has(id))
}

/** Muda a cada rodada e a cada tema: separa um toque atrasado da tela nova. */
const momentOf = (snap: StopSnap) => `${snap.stopRound}.${snap.stopTheme}`

async function assertHost(ctx: ModeActionContext) {
  const game = await ctx.db.game.findUnique({ where: { id: ctx.gameId }, select: { room: { select: { hostPlayerId: true } } } })
  if (!ctx.playerId || game?.room.hostPlayerId !== ctx.playerId) throw new Error('Só o host pode fazer isso')
}

const freshRound = (round: number) => ({
  stopRound: round, stopStartsAt: null, stopAnswers: {}, stopHanded: [], stopBy: null, stopTheme: 0, stopStrikes: {}, turnExpiresAt: undefined,
}) satisfies Partial<StopSnap>

async function go(ctx: Helpers, phase: Phase, patch: Partial<StopSnap>): Promise<StopResult> {
  await ctx.updateSnap(patch)
  await ctx.updatePhase(phase)
  return { phaseChanged: phase }
}

async function finish(ctx: Helpers): Promise<StopResult> {
  await ctx.finalizeReveal()
  return { phaseChanged: 'reveal' }
}

const startWriting = (ctx: Helpers, snap: StopSnap) => {
  const startsAt = Date.now() + STOP_INTRO_MS
  return go(ctx, 'stopWrite', { stopStartsAt: startsAt, turnExpiresAt: startsAt + snap.stopTimeSec * 1000 })
}
/** Todo mundo larga a caneta. */
const halt = (ctx: Helpers, by: string | null, patch: Partial<StopSnap> = {}) =>
  go(ctx, 'stopCollect', { ...patch, stopBy: by, turnExpiresAt: Date.now() + STOP_COLLECT_MS })
const startCheck = (ctx: Helpers, patch: Partial<StopSnap> = {}) =>
  go(ctx, 'stopCheck', { ...patch, stopTheme: 0, stopStrikes: {}, turnExpiresAt: undefined })

const themeRows = (snap: StopSnap, theme: number) =>
  scoreTheme({ answers: snap.stopAnswers, theme, letter: letterOf(snap), strikes: snap.stopStrikes, people: activeIds(snap) })

/** Soma os temas todos e abre o placar parcial. */
async function closeRound(ctx: Helpers, snap: StopSnap): Promise<StopResult> {
  const points = Object.fromEntries(activeIds(snap).map((id) => [id, 0]))
  snap.stopThemes.forEach((_, theme) => { for (const row of themeRows(snap, theme)) points[row.playerId] += row.points })
  const scores = { ...snap.stopScores }
  for (const [id, n] of Object.entries(points)) scores[id] += n
  const shouts = snap.stopBy ? { ...snap.stopShouts, [snap.stopBy]: (snap.stopShouts[snap.stopBy] ?? 0) + 1 } : snap.stopShouts
  return go(ctx, 'roundReveal', { stopScores: scores, stopShouts: shouts, stopHistory: [...snap.stopHistory, { letter: letterOf(snap), points }] })
}

const HOST_MOVES: Record<string, Phase> = { draw: 'stopReady', nextTheme: 'stopCheck', next: 'roundReveal' }

function answersFrom(value: unknown, snap: StopSnap): string[] {
  const list = Array.isArray(value) ? value : []
  return snap.stopThemes.map((_, i) => cleanText(typeof list[i] === 'string' ? list[i] : '').slice(0, STOP_ANSWER_MAX).trim())
}

/** Todas as jogadas. `moment` é a tela que a pessoa estava vendo. */
async function playStop(ctx: ModeActionContext): Promise<StopResult> {
  const snap = read(ctx.snap)
  const move = String(ctx.args.move)
  const fresh = ctx.args.moment === momentOf(snap)

  // Botões do host: o segundo toque chega com a tela já virada e não faz nada.
  if (move in HOST_MOVES) {
    await assertHost(ctx)
    if (!fresh || ctx.phase !== HOST_MOVES[move]) return NOTHING
    if (move === 'draw') return startWriting(ctx, snap)
    if (move === 'next') return snap.stopRound >= snap.stopRounds ? finish(ctx) : go(ctx, 'stopReady', freshRound(snap.stopRound + 1))
    if (snap.stopTheme + 1 >= snap.stopThemes.length) return closeRound(ctx, snap)
    await ctx.updateSnap({ stopTheme: snap.stopTheme + 1 })
    return NOTHING
  }

  if (!activeIds(snap).includes(ctx.playerId)) throw new Error('Você não está nesta partida')
  const writing = ctx.phase === 'stopWrite'

  if (move === 'fill' || move === 'hand' || move === 'stop') {
    // Entrega atrasada é normal depois do STOP: não vira erro na tela de ninguém.
    if (!fresh || !(writing || ctx.phase === 'stopCollect')) return NOTHING
    const handed = snap.stopHanded.includes(ctx.playerId)
    if (handed) return NOTHING
    const mine = answersFrom(ctx.args.answers, snap)
    const answers = { ...snap.stopAnswers, [ctx.playerId]: mine }
    if (writing) {
      if (move !== 'stop') {
        await ctx.updateSnap({ stopAnswers: answers })
        return { phaseChanged: null, quiet: filledBy(answers, ctx.playerId) === filledBy(snap.stopAnswers, ctx.playerId) }
      }
      if (Date.now() < (snap.stopStartsAt ?? 0)) throw new Error('Calma, a letra ainda está saindo')
      if (!isFull(mine, letterOf(snap))) throw new Error('Preencha todos os temas com a letra')
      return activeIds(snap).length === 1
        ? startCheck(ctx, { stopAnswers: answers, stopBy: ctx.playerId })
        : halt(ctx, ctx.playerId, { stopAnswers: answers, stopHanded: [ctx.playerId] })
    }
    // Rascunho que chega depois do STOP ainda vale, mas não fecha a porta pra entrega de verdade.
    if (move === 'fill') { await ctx.updateSnap({ stopAnswers: answers }); return { phaseChanged: null, quiet: true } }
    const stopHanded = [...snap.stopHanded, ctx.playerId]
    if (activeIds(snap).every((id) => stopHanded.includes(id))) return startCheck(ctx, { stopAnswers: answers, stopHanded })
    await ctx.updateSnap({ stopAnswers: answers, stopHanded })
    return NOTHING
  }

  if (move === 'strike') {
    if (ctx.phase !== 'stopCheck' || !fresh) throw new Error('Esse tema já passou')
    const target = String(ctx.args.target)
    if (target === ctx.playerId) throw new Error('A sua, quem julga são os outros')
    const rows = themeRows(snap, snap.stopTheme)
    const row = rows.find((r) => r.playerId === target)
    if (!row || row.out === 'vazia' || row.out === 'letra') throw new Error('Essa já está fora')
    // Contesta a palavra, então vale pra todo mundo que escreveu a mesma.
    const authors = rows.filter((r) => r.text && sameAnswer(r.text, row.text)).map((r) => r.playerId)
    if (authors.includes(ctx.playerId)) throw new Error('Você escreveu a mesma coisa')
    // `on` diz como deve ficar, então o pedido repetido não desfaz.
    const here = { ...snap.stopStrikes[snap.stopTheme] }
    for (const id of authors) {
      const others = (here[id] ?? []).filter((voter) => voter !== ctx.playerId)
      here[id] = ctx.args.on ? [...others, ctx.playerId] : others
    }
    await ctx.updateSnap({ stopStrikes: { ...snap.stopStrikes, [snap.stopTheme]: here } })
    return NOTHING
  }

  throw new Error('Jogada inválida')
}

/** O engine chama quando o prazo vence. */
async function skipPendingAnswers(ctx: ModeActionContext): Promise<StopResult> {
  if (ctx.phase === 'stopWrite') return halt(ctx, null)
  if (ctx.phase === 'stopCollect') return startCheck(ctx)
  return NOTHING
}

async function getMyStop(ctx: ModeActionContext): Promise<StopPrivate> {
  const snap = read(ctx.snap)
  return { answers: snap.stopAnswers[ctx.playerId] ?? [] }
}

async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const before = read(ctx.snap)
  if (!activeIds(before).includes(ctx.departedPlayerId)) return
  const snap: StopSnap = { ...before, stopDeparted: [...before.stopDeparted, ctx.departedPlayerId] }
  await ctx.updateSnap({ stopDeparted: snap.stopDeparted })
  if (activeIds(snap).length < MIN_ACTIVE) { await finish(ctx); return }
  if (ctx.phase === 'stopCollect' && activeIds(snap).every((id) => snap.stopHanded.includes(id))) await startCheck(ctx)
}

function highlightsOf(snap: StopSnap) {
  const active = activeIds(snap)
  const top = Math.max(0, ...active.map((id) => snap.stopShouts[id] ?? 0))
  const best = snap.stopHistory.flatMap(({ letter, points }) => active.map((id) => ({ playerId: id, letter, points: points[id] ?? 0 })))
    .sort((a, b) => b.points - a.points)
  return {
    /** Quem mais gritou STOP. */
    fastest: top > 0 ? { playerIds: active.filter((id) => snap.stopShouts[id] === top), count: top } : null,
    /** A melhor rodada de alguém. Com empate, ninguém. */
    bestRound: best[0]?.points > 0 && best[0].points !== best[1]?.points ? best[0] : null,
  }
}

function publicState({ snap: raw, phase }: ModePublicStateContext) {
  const snap = read(raw)
  const writing = phase === 'stopWrite' || phase === 'stopCollect'
  const rows = phase === 'stopCheck' ? themeRows(snap, snap.stopTheme) : null
  return {
    stop: {
      moment: momentOf(snap),
      round: snap.stopRound,
      totalRounds: snap.stopRounds,
      themes: snap.stopThemes,
      timeSec: snap.stopTimeSec,
      activePlayerIds: activeIds(snap),
      scores: snap.stopScores,
      /** Só depois do sorteio: antes, ninguém pode adiantar. */
      letter: phase === 'stopReady' ? null : letterOf(snap),
      /** Quantos temas cada um já preencheu. Nunca o texto. */
      filled: writing ? Object.fromEntries(activeIds(snap).map((id) => [id, filledBy(snap.stopAnswers, id)])) : null,
      stoppedBy: phase === 'stopReady' || phase === 'stopWrite' ? null : snap.stopBy,
      check: rows && { theme: snap.stopTheme, rows },
      lastRound: phase === 'roundReveal' ? snap.stopHistory.at(-1) ?? null : null,
      highlights: phase === 'reveal' ? highlightsOf(snap) : null,
    },
  }
}
export type StopState = ReturnType<typeof publicState>['stop']

const pick = <T extends number>(value: unknown, list: readonly T[], fallback: T): T => (list.includes(value as T) ? value as T : fallback)

function drawLetters(count: number): string[] {
  const pool = [...STOP_LETTERS]
  return Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
}

export const stopMode: GameMode = {
  id: 'stop',
  name: 'Stop',
  description: 'Uma letra, vários temas. Quem preencher tudo primeiro para todo mundo.',
  minPlayers: MIN_ACTIVE,
  maxPlayers: 16,
  defaultImpostors: 0,

  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'stopReady', 'stopWrite', 'stopCollect', 'stopCheck', 'roundReveal', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    const ids = ctx.players.map((p) => p.id)
    const rounds = pick(ctx.config.stopRounds, STOP_ROUNDS, DEFAULT_ROUNDS)
    const assignments: RoleAssignment[] = ids.map((playerId) => ({ playerId, role: 'player', isDealer: false, secret: {} }))
    const snap: StopSnap = {
      stopScores: Object.fromEntries(ids.map((id) => [id, 0])),
      stopDeparted: [],
      stopThemes: themesFrom(ctx.config.stopThemes),
      stopRounds: rounds,
      stopTimeSec: pick(ctx.config.stopTimeSec, STOP_TIMES, DEFAULT_TIME),
      stopLetters: drawLetters(rounds),
      stopHistory: [],
      stopShouts: {},
      ...freshRound(1),
    }
    return { assignments, meta: snap as unknown as Record<string, unknown> }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const snap = read(ctx.config)
    const active = activeIds(snap)
    const best = Math.max(0, ...active.map((id) => snap.stopScores[id]))
    if (best === 0) return { winner: 'none', impostorIds: [], eliminatedId: null, reason: 'Ninguém fez ponto' }
    return {
      winner: 'players', impostorIds: [], eliminatedId: null, reason: `${best} pontos`,
      winnerPlayerIds: active.filter((id) => snap.stopScores[id] === best),
    }
  },

  actions: { playStop, getMyStop, skipPendingAnswers },
  onPlayerLeft,
  publicState,
}
