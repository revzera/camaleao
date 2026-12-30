import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
} from '../types'
import { drawContent, type DrawMemory } from '../content/draw'
import { rankQuestions, type RankQuestion } from '../content/library/ranking-maluco'
import { cleanClue, lengthFor, roundsFor } from './na-medida-rules'
import { hitsOf, isOrder, pickItems, RANK_TEXT_MAX, rankPoints, rankStyleOf, writesOn, type RankItem, type RankStyle } from './ranking-maluco-rules'

// Regras: docs/ranking-maluco.md. Tudo no configSnap leva o prefixo `rank`.
//
// O dono da rodada e a galera ordenam ao mesmo tempo. Até a revelação, ordem
// nenhuma sai em publicState: cada um só busca a própria, por getMyRank.

const MIN_ACTIVE = 3

export interface RankRound {
  ownerId: string
  question: string
  top: string
  bottom: string
  items: RankItem[]
  /** Do 1º ao 5º, em índices de `items`. */
  right: number[]
  guesses: Record<string, number[]>
  points: Record<string, number>
  /** null quando o dono saiu antes da revelação. */
  ownerPoints: number | null
}

interface RankSnap {
  rankScores: Record<string, number>
  rankDeparted: string[]
  /** Conta também a rodada que não valeu: é o que separa um toque atrasado da rodada nova. */
  rankRound: number
  rankOwnerId: string
  /** Quem ainda vai ser o dono, na ordem. */
  rankQueue: string[]
  rankStyle: RankStyle
  rankQuestion: RankQuestion
  rankWritten: Record<string, string>
  /** Vazio enquanto a galera escreve. */
  rankItems: RankItem[]
  /** A ordem de cada um, a do dono também. */
  rankOrders: Record<string, number[]>
  rankHistory: RankRound[]
  /** Por que a rodada anterior não valeu. */
  rankSkipped: 'saiu' | 'passou' | null
  rankUsedIds: string[]
}

type Phase = 'rankWrite' | 'rankOrder' | 'roundReveal' | 'reveal'
export type RankResult = { phaseChanged: Phase | null }
type Helpers = ModeRuntimeHelpers & { gameId: string }

/** O que só esta pessoa pode ver. */
export interface RankPrivate {
  text: string | null
  order: number[] | null
}

const read = (snap: Record<string, unknown>) => snap as unknown as RankSnap
const NOTHING: RankResult = { phaseChanged: null }

function activeIds(snap: RankSnap): string[] {
  const gone = new Set(snap.rankDeparted)
  return Object.keys(snap.rankScores).filter((id) => !gone.has(id))
}
const guesserIds = (snap: RankSnap) => activeIds(snap).filter((id) => id !== snap.rankOwnerId)
const everyoneWrote = (snap: RankSnap) => guesserIds(snap).every((id) => id in snap.rankWritten)
/** O dono que saiu depois de mandar a ordem não trava ninguém. */
const everyoneOrdered = (snap: RankSnap) => snap.rankOwnerId in snap.rankOrders && guesserIds(snap).every((id) => id in snap.rankOrders)

/** Muda a cada rodada: separa um toque atrasado da rodada nova. */
const momentOf = (snap: RankSnap) => String(snap.rankRound)

async function assertHost(ctx: ModeActionContext) {
  const game = await ctx.db.game.findUnique({
    where: { id: ctx.gameId },
    select: { room: { select: { hostPlayerId: true } } },
  })
  if (game?.room.hostPlayerId !== ctx.playerId) throw new Error('Só o host pode fazer isso')
}

/** O que começa zerado em toda rodada. */
function freshRound(round: number, style: RankStyle, usedInRoom: string[], memory: DrawMemory) {
  const drawn = drawContent({ pool: rankQuestions, idOf: (q) => q.id, usedInRoom, memory })
  const question = drawn.items[0]
  const writing = writesOn(style, round)
  const phase: Phase = writing ? 'rankWrite' : 'rankOrder'
  return {
    phase,
    patch: {
      rankRound: round,
      rankQuestion: question,
      rankWritten: {},
      rankItems: writing ? [] : pickItems({}, question.items),
      rankOrders: {},
      rankUsedIds: drawn.usedInRoom,
    } satisfies Partial<RankSnap>,
  }
}

async function finish(ctx: Helpers): Promise<RankResult> {
  await ctx.finalizeReveal()
  return { phaseChanged: 'reveal' }
}

/** Passa pro próximo dono, ou encerra se todo mundo já foi. */
async function nextRound(ctx: Helpers, snap: RankSnap, skipped: RankSnap['rankSkipped'] = null): Promise<RankResult> {
  const [ownerId, ...queue] = snap.rankQueue
  if (!ownerId) return finish(ctx)
  const { phase, patch } = freshRound(snap.rankRound + 1, snap.rankStyle, snap.rankUsedIds, await ctx.drawMemory())
  await ctx.updateSnap({ ...patch, rankOwnerId: ownerId, rankQueue: queue, rankSkipped: skipped })
  await ctx.updateRoomConfig({ rankUsedIds: patch.rankUsedIds })
  await ctx.updatePhase(phase)
  return { phaseChanged: phase }
}

async function closeWriting(ctx: Helpers, snap: RankSnap): Promise<RankResult> {
  await ctx.updateSnap({ rankItems: pickItems(snap.rankWritten, snap.rankQuestion.items) })
  await ctx.updatePhase('rankOrder')
  return { phaseChanged: 'rankOrder' }
}

async function closeRound(ctx: Helpers, snap: RankSnap): Promise<RankResult> {
  const { rankOwnerId: ownerId, rankQuestion: question, rankItems: items } = snap
  const right = snap.rankOrders[ownerId]
  const guesses = Object.fromEntries(guesserIds(snap).filter((id) => id in snap.rankOrders).map((id) => [id, snap.rankOrders[id]]))
  const points = Object.fromEntries(Object.entries(guesses).map(([id, guess]) => [id, rankPoints(right, guess)]))
  const earned = Object.values(points)
  const ownerPoints = snap.rankDeparted.includes(ownerId) ? null
    : earned.length ? Math.round(earned.reduce((a, b) => a + b, 0) / earned.length) : 0
  const scores = { ...snap.rankScores }
  for (const [id, n] of Object.entries(points)) scores[id] += n
  if (ownerPoints !== null) scores[ownerId] += ownerPoints
  const round: RankRound = {
    ownerId, question: question.text, top: question.top, bottom: question.bottom, items, right, guesses, points, ownerPoints,
  }
  await ctx.updateSnap({ rankScores: scores, rankHistory: [...snap.rankHistory, round] })
  await ctx.updatePhase('roundReveal')
  return { phaseChanged: 'roundReveal' }
}

const HOST_MOVES: Record<string, Phase[]> = {
  next: ['roundReveal'], closeWriting: ['rankWrite'], close: ['rankOrder'], skip: ['rankWrite', 'rankOrder'],
}

/** Todas as jogadas. `moment` é a rodada que a pessoa estava vendo. */
async function playRank(ctx: ModeActionContext): Promise<RankResult> {
  const snap = read(ctx.snap)
  const move = String(ctx.args.move)
  const fresh = ctx.args.moment === momentOf(snap)

  // Botões do host: o segundo toque chega com a rodada já virada e não faz nada.
  if (move in HOST_MOVES) {
    await assertHost(ctx)
    if (!fresh || !HOST_MOVES[move].includes(ctx.phase as Phase)) return NOTHING
    if (move === 'closeWriting') return closeWriting(ctx, snap)
    if (move === 'close') {
      if (!(snap.rankOwnerId in snap.rankOrders)) throw new Error('Falta a ordem de quem está na berlinda')
      return closeRound(ctx, snap)
    }
    return nextRound(ctx, snap, move === 'skip' ? 'passou' : null)
  }

  if (!activeIds(snap).includes(ctx.playerId)) throw new Error('Você não está nesta partida')
  if (!fresh) throw new Error('Essa rodada já passou')

  if (move === 'write') {
    if (ctx.playerId === snap.rankOwnerId) throw new Error('Nesta rodada, quem escreve é a galera')
    if (ctx.phase !== 'rankWrite') throw new Error('Já fechou: as cinco estão na mesa')
    const text = cleanClue(String(ctx.args.text ?? ''))
    if (!text) throw new Error('Escreva alguma coisa')
    if (text.length > RANK_TEXT_MAX) throw new Error(`Cabe em ${RANK_TEXT_MAX} letras`)
    const next = { ...snap, rankWritten: { ...snap.rankWritten, [ctx.playerId]: text } }
    await ctx.updateSnap({ rankWritten: next.rankWritten })
    return everyoneWrote(next) ? closeWriting(ctx, next) : NOTHING
  }

  if (move === 'order') {
    if (ctx.phase !== 'rankOrder') throw new Error('Essa rodada já fechou')
    const { order } = ctx.args
    if (!isOrder(order)) throw new Error('Ordem incompleta')
    if (snap.rankOrders[ctx.playerId]?.join() === order.join()) return NOTHING
    const next = { ...snap, rankOrders: { ...snap.rankOrders, [ctx.playerId]: order } }
    await ctx.updateSnap({ rankOrders: next.rankOrders })
    return everyoneOrdered(next) ? closeRound(ctx, next) : NOTHING
  }

  throw new Error('Jogada inválida')
}

async function getMyRank(ctx: ModeActionContext): Promise<RankPrivate> {
  const snap = read(ctx.snap)
  return { text: snap.rankWritten[ctx.playerId] ?? null, order: snap.rankOrders[ctx.playerId] ?? null }
}

async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const before = read(ctx.snap)
  const gone = ctx.departedPlayerId
  if (!activeIds(before).includes(gone)) return
  const isOwner = gone === before.rankOwnerId
  const orders = { ...before.rankOrders }
  // A ordem do dono continua valendo: é ela que a galera está adivinhando.
  if (!isOwner) delete orders[gone]
  const patch: Partial<RankSnap> = {
    rankDeparted: [...before.rankDeparted, gone],
    rankQueue: before.rankQueue.filter((id) => id !== gone),
    rankOrders: orders,
  }
  const snap: RankSnap = { ...before, ...patch }
  await ctx.updateSnap(patch)

  if (activeIds(snap).length < MIN_ACTIVE) { await finish(ctx); return }
  const playing = ctx.phase === 'rankWrite' || ctx.phase === 'rankOrder'
  if (playing && isOwner && !(gone in orders)) { await nextRound(ctx, snap, 'saiu'); return }
  if (ctx.phase === 'rankWrite' && everyoneWrote(snap)) await closeWriting(ctx, snap)
  else if (ctx.phase === 'rankOrder' && everyoneOrdered(snap)) await closeRound(ctx, snap)
}

/** Curiosidades do final, tiradas só de rodadas já reveladas. */
function highlightsOf(snap: RankSnap) {
  const active = new Set(activeIds(snap))
  const hits: Record<string, number> = {}
  const books: { playerId: string; points: number }[] = []
  for (const { ownerId, right, guesses, ownerPoints } of snap.rankHistory) {
    for (const [id, guess] of Object.entries(guesses)) {
      if (active.has(id)) hits[id] = (hits[id] ?? 0) + hitsOf(right, guess).filter(Boolean).length
    }
    if (ownerPoints && active.has(ownerId)) books.push({ playerId: ownerId, points: ownerPoints })
  }
  const clearest = Math.max(0, ...books.map((b) => b.points))
  const open = books.filter((b) => b.points === clearest)
  const most = Math.max(0, ...Object.values(hits))
  return {
    /** Quem mais acertou posições dos outros. */
    knowsAll: most > 0 ? { playerIds: Object.keys(hits).filter((id) => hits[id] === most), count: most } : null,
    /** Quem a galera mais acertou. Com empate, ninguém. */
    openBook: open.length === 1 ? open[0] : null,
  }
}

/** O que a sala inteira vê: a pergunta, as coisas e quem já mandou. Nunca uma ordem nem quem escreveu o quê. */
function publicState({ snap: raw, phase }: ModePublicStateContext) {
  const snap = read(raw)
  const playing = phase === 'rankWrite' || phase === 'rankOrder'
  const sent = phase === 'rankWrite' ? snap.rankWritten : phase === 'rankOrder' ? snap.rankOrders : {}
  return {
    rank: {
      moment: momentOf(snap),
      round: snap.rankRound,
      totalRounds: snap.rankRound + snap.rankQueue.length,
      ownerId: snap.rankOwnerId,
      activePlayerIds: activeIds(snap),
      scores: snap.rankScores,
      skipped: playing ? snap.rankSkipped : null,
      question: playing ? { text: snap.rankQuestion.text, top: snap.rankQuestion.top, bottom: snap.rankQuestion.bottom } : null,
      items: phase === 'rankOrder' ? snap.rankItems.map((i) => i.text) : [],
      /** Na ordem da mesa, pra não contar quem mandou primeiro. */
      sentIds: activeIds(snap).filter((id) => id in sent),
      ownerSent: phase === 'rankOrder' && snap.rankOwnerId in snap.rankOrders,
      lastRound: phase === 'roundReveal' ? snap.rankHistory.at(-1) ?? null : null,
      highlights: phase === 'reveal' ? highlightsOf(snap) : null,
    },
  }
}
export type RankState = ReturnType<typeof publicState>['rank']

export const rankingMalucoMode: GameMode = {
  id: 'ranking-maluco',
  name: 'Ranking Maluco',
  description: 'Uma pessoa põe cinco coisas em ordem. A galera tenta acertar a cabeça dela.',
  minPlayers: MIN_ACTIVE,
  maxPlayers: 16,
  defaultImpostors: 0,

  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'rankWrite', 'rankOrder', 'roundReveal', 'reveal'],

  shownContent({ snap }) {
    return [{ id: read(snap).rankQuestion.id }]
  },

  setup(ctx: SetupContext): SetupResult {
    const ids = ctx.players.map((p) => p.id)
    const start = Math.floor(Math.random() * ids.length)
    const lap = [...ids.slice(start), ...ids.slice(0, start)]
    const rounds = roundsFor(lengthFor(ctx.config.rankLength, ids.length), ids.length)
    const [ownerId, ...queue] = [...lap, ...lap].slice(0, rounds)
    const style = rankStyleOf(ctx.config.rankStyle)
    const { phase, patch } = freshRound(1, style, (ctx.roomConfig.rankUsedIds as string[] | undefined) ?? [], ctx.memory)

    const assignments: RoleAssignment[] = ids.map((playerId) => ({ playerId, role: 'player', isDealer: false, secret: {} }))
    const snap: RankSnap = {
      rankScores: Object.fromEntries(ids.map((id) => [id, 0])),
      rankDeparted: [],
      rankOwnerId: ownerId,
      rankQueue: queue,
      rankStyle: style,
      rankHistory: [],
      rankSkipped: null,
      ...patch,
    }
    return {
      assignments,
      meta: snap as unknown as Record<string, unknown>,
      roomConfigPatch: { rankUsedIds: patch.rankUsedIds },
      firstPhase: phase,
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const snap = read(ctx.config)
    const active = activeIds(snap)
    const best = Math.max(0, ...active.map((id) => snap.rankScores[id]))
    if (best === 0) return { winner: 'none', impostorIds: [], eliminatedId: null, reason: 'Ninguém fez ponto' }
    return {
      winner: 'players',
      impostorIds: [],
      eliminatedId: null,
      reason: `${best} ${best === 1 ? 'ponto' : 'pontos'}`,
      winnerPlayerIds: active.filter((id) => snap.rankScores[id] === best),
    }
  },

  actions: { playRank, getMyRank },
  onPlayerLeft,
  publicState,
}
