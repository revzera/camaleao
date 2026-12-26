import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
} from '../types'
import { drawContent, type DrawMemory } from '../content/draw'
import { medidaIdeas, medidaPairs, type MedidaPair } from '../content/library/na-medida'
import { BULLSEYE, CLUE_MAX, cleanClue, lengthFor, medidorPoints, pointsFor, roundsFor, styleOf, type MedidaStyle } from './na-medida-rules'

// Regras: docs/na-medida.md. Tudo no configSnap leva o prefixo `medida`.
//
// A régua é de todos desde o começo. O ponto só chega ao Medidor, por getMyMedida.

const MIN_ACTIVE = 3

export interface MedidaRound {
  medidorId: string
  left: string
  right: string
  clue: string
  target: number
  /** Onde cada um confirmou. Quem não confirmou não aparece. */
  guesses: Record<string, number>
  points: Record<string, number>
  /** null quando o Medidor saiu antes da revelação. */
  medidorPoints: number | null
}

interface MedidaSnap {
  medidaScores: Record<string, number>
  medidaDeparted: string[]
  /** Conta também a rodada que não valeu: é o que separa um toque atrasado da rodada nova. */
  medidaRound: number
  medidaMedidorId: string
  /** Quem ainda vai ser Medidor, na ordem. */
  medidaQueue: string[]
  /** Partida começada antes dessa opção existir não tem: era de opostos. */
  medidaStyle?: MedidaStyle
  medidaPair: MedidaPair
  medidaTarget: number
  medidaSwapped: boolean
  medidaClue: string | null
  medidaGuesses: Record<string, number>
  medidaHistory: MedidaRound[]
  /** Por que a rodada anterior não valeu. */
  medidaSkipped: 'saiu' | 'passou' | null
  medidaUsedIds: string[]
}

type Phase = 'medidaClue' | 'medidaGuess' | 'roundReveal' | 'reveal'
export type MedidaResult = { phaseChanged: Phase | null }
type Helpers = ModeRuntimeHelpers & { gameId: string }

/** O que só esta pessoa pode ver. */
export interface MedidaPrivate {
  /** Só pro Medidor. */
  secret: { left: string; right: string; idea?: string; target: number; canSwap: boolean } | null
  /** Onde ela mesma confirmou. */
  guess: number | null
}

const read = (snap: Record<string, unknown>) => snap as unknown as MedidaSnap
const NOTHING: MedidaResult = { phaseChanged: null }

function activeIds(snap: MedidaSnap): string[] {
  const gone = new Set(snap.medidaDeparted)
  return Object.keys(snap.medidaScores).filter((id) => !gone.has(id))
}
const guesserIds = (snap: MedidaSnap) => activeIds(snap).filter((id) => id !== snap.medidaMedidorId)

/** Muda a cada rodada e a cada vez que gira de novo. */
const momentOf = (snap: MedidaSnap) => `${snap.medidaRound}.${snap.medidaSwapped ? 1 : 0}`

async function assertHost(ctx: ModeActionContext) {
  const game = await ctx.db.game.findUnique({
    where: { id: ctx.gameId },
    select: { room: { select: { hostPlayerId: true } } },
  })
  if (game?.room.hostPlayerId !== ctx.playerId) throw new Error('Só o host pode fazer isso')
}

function drawRuler(style: MedidaStyle, usedInRoom: string[], memory: DrawMemory) {
  const drawn = drawContent({ pool: style === 'situacao' ? medidaIdeas : medidaPairs, idOf: (p) => p.id, usedInRoom, memory })
  return { pair: drawn.items[0], target: Math.floor(Math.random() * 101), usedIds: drawn.usedInRoom }
}

async function finish(ctx: Helpers): Promise<MedidaResult> {
  await ctx.finalizeReveal()
  return { phaseChanged: 'reveal' }
}

/** Passa pro próximo Medidor, ou encerra se todo mundo já foi. */
async function nextRound(ctx: Helpers, snap: MedidaSnap, skipped: MedidaSnap['medidaSkipped'] = null): Promise<MedidaResult> {
  const [medidorId, ...queue] = snap.medidaQueue
  if (!medidorId) return finish(ctx)
  const { pair, target, usedIds } = drawRuler(snap.medidaStyle ?? 'opostos', snap.medidaUsedIds, await ctx.drawMemory())
  await ctx.updateSnap({
    medidaRound: snap.medidaRound + 1,
    medidaMedidorId: medidorId,
    medidaQueue: queue,
    medidaPair: pair,
    medidaTarget: target,
    medidaSwapped: false,
    medidaClue: null,
    medidaGuesses: {},
    medidaSkipped: skipped,
    medidaUsedIds: usedIds,
  })
  await ctx.updateRoomConfig({ medidaUsedIds: usedIds })
  await ctx.updatePhase('medidaClue')
  return { phaseChanged: 'medidaClue' }
}

async function closeRound(ctx: Helpers, snap: MedidaSnap): Promise<MedidaResult> {
  const { medidaPair: pair, medidaTarget: target, medidaMedidorId: medidorId } = snap
  const guesses = Object.fromEntries(guesserIds(snap).filter((id) => id in snap.medidaGuesses).map((id) => [id, snap.medidaGuesses[id]]))
  const points = Object.fromEntries(Object.entries(guesses).map(([id, guess]) => [id, pointsFor(target, guess)]))
  const forMedidor = snap.medidaDeparted.includes(medidorId) ? null : medidorPoints(Object.values(points))
  const scores = { ...snap.medidaScores }
  for (const [id, n] of Object.entries(points)) scores[id] += n
  if (forMedidor !== null) scores[medidorId] += forMedidor
  const round: MedidaRound = {
    medidorId, left: pair.left, right: pair.right, clue: snap.medidaClue ?? '', target, guesses, points, medidorPoints: forMedidor,
  }
  await ctx.updateSnap({ medidaScores: scores, medidaHistory: [...snap.medidaHistory, round] })
  await ctx.updatePhase('roundReveal')
  return { phaseChanged: 'roundReveal' }
}

/** Todas as jogadas. `moment` é a rodada que a pessoa estava vendo. */
async function playMedida(ctx: ModeActionContext): Promise<MedidaResult> {
  const snap = read(ctx.snap)
  const { move, moment } = ctx.args
  const fresh = moment === momentOf(snap)

  // Botões do host: o segundo toque chega com a rodada já virada e não faz nada.
  if (move === 'next' || move === 'close' || move === 'skip') {
    await assertHost(ctx)
    const phase: Phase = move === 'next' ? 'roundReveal' : move === 'close' ? 'medidaGuess' : 'medidaClue'
    if (!fresh || ctx.phase !== phase) return NOTHING
    if (move === 'close') return closeRound(ctx, snap)
    return nextRound(ctx, snap, move === 'skip' ? 'passou' : null)
  }

  if (!activeIds(snap).includes(ctx.playerId)) throw new Error('Você não está nesta partida')
  const isMedidor = ctx.playerId === snap.medidaMedidorId

  if (move === 'swap') {
    if (!isMedidor) throw new Error('Só o Medidor gira de novo')
    if (!fresh || ctx.phase !== 'medidaClue' || snap.medidaSwapped) return NOTHING
    const { pair, target, usedIds } = drawRuler(snap.medidaStyle ?? 'opostos', snap.medidaUsedIds, await ctx.drawMemory())
    await ctx.updateSnap({ medidaPair: pair, medidaTarget: target, medidaSwapped: true, medidaUsedIds: usedIds })
    await ctx.updateRoomConfig({ medidaUsedIds: usedIds })
    return NOTHING
  }

  if (move === 'clue') {
    if (!isMedidor) throw new Error('Só o Medidor dá o exemplo')
    if (!fresh) throw new Error('O ponto mudou. Olhe de novo')
    if (ctx.phase !== 'medidaClue') return NOTHING
    const clue = cleanClue(String(ctx.args.text ?? ''))
    if (!clue) throw new Error('Escreva um exemplo')
    if (clue.length > CLUE_MAX) throw new Error(`O exemplo cabe em ${CLUE_MAX} letras`)
    await ctx.updateSnap({ medidaClue: clue })
    await ctx.updatePhase('medidaGuess')
    return { phaseChanged: 'medidaGuess' }
  }

  if (move === 'place') {
    if (isMedidor) throw new Error('O Medidor não mexe no ponteiro')
    if (!fresh || ctx.phase !== 'medidaGuess') throw new Error('Essa rodada já fechou')
    const value = ctx.args.value
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 100) throw new Error('Ponteiro fora da régua')
    if (snap.medidaGuesses[ctx.playerId] === value) return NOTHING
    const guesses = { ...snap.medidaGuesses, [ctx.playerId]: value }
    await ctx.updateSnap({ medidaGuesses: guesses })
    const next = { ...snap, medidaGuesses: guesses }
    return guesserIds(next).every((id) => id in guesses) ? closeRound(ctx, next) : NOTHING
  }

  throw new Error('Jogada inválida')
}

async function getMyMedida(ctx: ModeActionContext): Promise<MedidaPrivate> {
  const snap = read(ctx.snap)
  const knows = ctx.playerId === snap.medidaMedidorId && (ctx.phase === 'medidaClue' || ctx.phase === 'medidaGuess')
  return {
    secret: knows
      ? { left: snap.medidaPair.left, right: snap.medidaPair.right, idea: snap.medidaPair.idea, target: snap.medidaTarget, canSwap: !snap.medidaSwapped }
      : null,
    guess: snap.medidaGuesses[ctx.playerId] ?? null,
  }
}

async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const before = read(ctx.snap)
  const gone = ctx.departedPlayerId
  if (!activeIds(before).includes(gone)) return
  const guesses = { ...before.medidaGuesses }
  delete guesses[gone]
  const patch: Partial<MedidaSnap> = {
    medidaDeparted: [...before.medidaDeparted, gone],
    medidaQueue: before.medidaQueue.filter((id) => id !== gone),
    medidaGuesses: guesses,
  }
  const snap: MedidaSnap = { ...before, ...patch }
  await ctx.updateSnap(patch)

  if (activeIds(snap).length < MIN_ACTIVE) { await finish(ctx); return }
  if (ctx.phase === 'medidaClue' && gone === snap.medidaMedidorId) { await nextRound(ctx, snap, 'saiu'); return }
  // Com o exemplo na mesa a rodada segue, mesmo sem o Medidor.
  if (ctx.phase === 'medidaGuess' && guesserIds(snap).every((id) => id in guesses)) await closeRound(ctx, snap)
}

/** Curiosidades do final, tiradas só de rodadas já reveladas. */
function highlightsOf(snap: MedidaSnap) {
  const active = new Set(activeIds(snap))
  const hits: Record<string, number> = {}
  for (const round of snap.medidaHistory) {
    for (const [id, n] of Object.entries(round.points)) if (n === BULLSEYE && active.has(id)) hits[id] = (hits[id] ?? 0) + 1
  }
  const most = Math.max(0, ...Object.values(hits))
  let clearest: { playerId: string; clue: string; points: number } | null = null
  for (const { medidorId, clue, medidorPoints: points } of snap.medidaHistory) {
    if (points && active.has(medidorId) && points > (clearest?.points ?? 0)) clearest = { playerId: medidorId, clue, points }
  }
  return {
    bullseyes: most > 0 ? { playerIds: Object.keys(hits).filter((id) => hits[id] === most), count: most } : null,
    clearest,
  }
}

/** O que a sala inteira vê: a régua e quem já confirmou, nunca o ponto nem os ponteiros. */
function publicState({ snap: raw, phase }: ModePublicStateContext) {
  const snap = read(raw)
  const guessing = phase === 'medidaGuess'
  return {
    medida: {
      moment: momentOf(snap),
      style: snap.medidaStyle ?? 'opostos',
      round: snap.medidaRound,
      totalRounds: snap.medidaRound + snap.medidaQueue.length,
      medidorId: snap.medidaMedidorId,
      activePlayerIds: activeIds(snap),
      scores: snap.medidaScores,
      skipped: phase === 'medidaClue' ? snap.medidaSkipped : null,
      ruler: guessing || phase === 'medidaClue' ? { left: snap.medidaPair.left, right: snap.medidaPair.right, clue: snap.medidaClue } : null,
      /** Na ordem da mesa, pra não contar quem confirmou primeiro. */
      confirmedIds: guessing ? guesserIds(snap).filter((id) => id in snap.medidaGuesses) : [],
      lastRound: phase === 'roundReveal' ? snap.medidaHistory.at(-1) ?? null : null,
      highlights: phase === 'reveal' ? highlightsOf(snap) : null,
    },
  }
}
export type MedidaState = ReturnType<typeof publicState>['medida']

export const naMedidaMode: GameMode = {
  id: 'na-medida',
  name: 'Na Medida',
  description: 'O ponteiro cai num ponto que só um vê. Ele conta algo daquele nível, e a galera tenta acertar.',
  minPlayers: MIN_ACTIVE,
  maxPlayers: 16,
  defaultImpostors: 0,

  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'medidaClue', 'medidaGuess', 'roundReveal', 'reveal'],

  shownContent({ snap }) {
    return [{ id: read(snap).medidaPair.id }]
  },

  setup(ctx: SetupContext): SetupResult {
    const ids = ctx.players.map((p) => p.id)
    const start = Math.floor(Math.random() * ids.length)
    const lap = [...ids.slice(start), ...ids.slice(0, start)]
    const rounds = roundsFor(lengthFor(ctx.config.medidaLength, ids.length), ids.length)
    const [medidorId, ...queue] = [...lap, ...lap].slice(0, rounds)
    const style = styleOf(ctx.config.medidaStyle)
    const { pair, target, usedIds } = drawRuler(style, (ctx.roomConfig.medidaUsedIds as string[] | undefined) ?? [], ctx.memory)

    const assignments: RoleAssignment[] = ids.map((playerId) => ({ playerId, role: 'player', isDealer: false, secret: {} }))
    const snap: MedidaSnap = {
      medidaScores: Object.fromEntries(ids.map((id) => [id, 0])),
      medidaDeparted: [],
      medidaRound: 1,
      medidaMedidorId: medidorId,
      medidaQueue: queue,
      medidaStyle: style,
      medidaPair: pair,
      medidaTarget: target,
      medidaSwapped: false,
      medidaClue: null,
      medidaGuesses: {},
      medidaHistory: [],
      medidaSkipped: null,
      medidaUsedIds: usedIds,
    }
    return {
      assignments,
      meta: snap as unknown as Record<string, unknown>,
      roomConfigPatch: { medidaUsedIds: usedIds },
      firstPhase: 'medidaClue',
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const snap = read(ctx.config)
    const active = activeIds(snap)
    const best = Math.max(0, ...active.map((id) => snap.medidaScores[id]))
    if (best === 0) return { winner: 'none', impostorIds: [], eliminatedId: null, reason: 'Ninguém fez ponto' }
    return {
      winner: 'players',
      impostorIds: [],
      eliminatedId: null,
      reason: `${best} ${best === 1 ? 'ponto' : 'pontos'}`,
      winnerPlayerIds: active.filter((id) => snap.medidaScores[id] === best),
    }
  },

  actions: { playMedida, getMyMedida },
  onPlayerLeft,
  publicState,
}
