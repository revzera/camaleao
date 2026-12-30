import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
} from '../types'
import { drawContent, type DrawMemory } from '../content/draw'
import { wordsOf, type LeilaoPack } from '../content/library/quem-da-menos'
import {
  isOver, LEILAO_BID_SEC, LEILAO_OPEN_SEC, LEILAO_FIXED, LEILAO_INTRO_MS, LEILAO_MAX_BID, LEILAO_WORDS, lowest, other, packOf, scoreOf, secondsOf, leilaoStyleOf,
  type LeilaoBid, type LeilaoResult, type LeilaoStyle, type Side,
} from './quem-da-menos-rules'

// Regras: docs/quem-da-menos.md. Tudo no configSnap leva o prefixo `leilao`.
//
// Os dois pivôs não podem ver a lista, e a TV fica na frente deles. Por isso a
// palavra da vez e as próximas NUNCA saem em publicState: quem pode ver busca
// em getMyLeilao. Só a palavra que já foi jogada é pública.

const MIN_PLAYERS = 4
/** Pivô e mais um. */
const MIN_TEAM = 2

interface LeilaoTeam { pivotId: string; playerIds: string[] }

interface LeilaoSnap {
  leilaoStyle: LeilaoStyle
  leilaoPack: LeilaoPack
  leilaoClueSec: number
  leilaoTeams: [LeilaoTeam, LeilaoTeam]
  /** As jogadas e as que faltam, na ordem. */
  leilaoWords: string[]
  leilaoUsedIds: string[]
  /** Quem abre a primeira palavra. Depois os times se alternam. */
  leilaoFirst: Side
  leilaoBids: LeilaoBid[]
  /** Quem está dando as dicas agora. */
  leilaoPlaying: { side: Side; of: number; clue: number; startsAt: number } | null
  leilaoHistory: LeilaoResult[]
  /** Muda quando alguém sai no meio: invalida o toque na tela antiga. */
  leilaoEpoch: number
  turnExpiresAt?: number
}

type Phase = 'leilaoTeams' | 'leilaoBid' | 'leilaoClue' | 'roundReveal' | 'reveal'
export type LeilaoMoveResult = { phaseChanged: Phase | null }
type Helpers = ModeRuntimeHelpers & { gameId: string }

/** O que só esta pessoa pode ver: a lista, se ela não for pivô. */
export interface LeilaoPrivate { words: string[] | null }

const read = (snap: Record<string, unknown>) => snap as unknown as LeilaoSnap
const NOTHING: LeilaoMoveResult = { phaseChanged: null }
const sideOf = (snap: LeilaoSnap, id: string): Side | null => (snap.leilaoTeams[0].playerIds.includes(id) ? 0 : snap.leilaoTeams[1].playerIds.includes(id) ? 1 : null)
const isPivot = (snap: LeilaoSnap, id: string) => snap.leilaoTeams.some((t) => t.pivotId === id)
const opener = (snap: LeilaoSnap): Side => (snap.leilaoHistory.length % 2 === 0 ? snap.leilaoFirst : other(snap.leilaoFirst))
/** De quem é o próximo lance. */
const bidder = (snap: LeilaoSnap): Side => (snap.leilaoBids.length % 2 === 0 ? opener(snap) : other(opener(snap)))
const momentOf = (snap: LeilaoSnap) => [snap.leilaoEpoch, snap.leilaoHistory.length, snap.leilaoBids.length, snap.leilaoPlaying?.clue ?? 0].join('.')

async function assertHost(ctx: ModeActionContext) {
  const game = await ctx.db.game.findUnique({ where: { id: ctx.gameId }, select: { room: { select: { hostPlayerId: true } } } })
  if (!ctx.playerId || game?.room.hostPlayerId !== ctx.playerId) throw new Error('Só o host pode fazer isso')
}

async function go(ctx: Helpers, phase: Phase, patch: Partial<LeilaoSnap>): Promise<LeilaoMoveResult> {
  await ctx.updateSnap(patch)
  await ctx.updatePhase(phase)
  return { phaseChanged: phase }
}
async function finish(ctx: Helpers): Promise<LeilaoMoveResult> {
  await ctx.finalizeReveal()
  return { phaseChanged: 'reveal' }
}

function startClues(ctx: Helpers, snap: LeilaoSnap, side: Side, of: number, patch: Partial<LeilaoSnap> = {}) {
  const startsAt = Date.now() + LEILAO_INTRO_MS
  return go(ctx, 'leilaoClue', { ...patch, leilaoPlaying: { side, of, clue: 1, startsAt }, turnExpiresAt: startsAt + snap.leilaoClueSec * 1000 })
}
/** Abre a palavra da vez: leilão, ou direto pras dicas. */
function openWord(ctx: Helpers, snap: LeilaoSnap, patch: Partial<LeilaoSnap> = {}) {
  if (snap.leilaoStyle === 'direto') return startClues(ctx, snap, opener(snap), LEILAO_FIXED, { ...patch, leilaoBids: [] })
  return go(ctx, 'leilaoBid', { ...patch, leilaoBids: [], leilaoPlaying: null, turnExpiresAt: Date.now() + LEILAO_OPEN_SEC * 1000 })
}

function closeWord(ctx: Helpers, snap: LeilaoSnap, hit: boolean) {
  const { side, of, clue } = snap.leilaoPlaying!
  const result: LeilaoResult = {
    word: snap.leilaoWords[snap.leilaoHistory.length], side, of, hitAt: hit ? clue : null, won: hit ? side : other(side), pivotId: snap.leilaoTeams[side].pivotId,
  }
  return go(ctx, 'roundReveal', { leilaoHistory: [...snap.leilaoHistory, result], leilaoPlaying: null, leilaoBids: [], turnExpiresAt: undefined })
}
async function miss(ctx: Helpers, snap: LeilaoSnap): Promise<LeilaoMoveResult> {
  const playing = snap.leilaoPlaying!
  if (playing.clue >= playing.of) return closeWord(ctx, snap, false)
  await ctx.updateSnap({ leilaoPlaying: { ...playing, clue: playing.clue + 1 }, turnExpiresAt: Date.now() + snap.leilaoClueSec * 1000 })
  return NOTHING
}

/** Um lance, ou a dúvida. O menor possível vai direto pras dicas: ninguém baixa de 1. */
async function bid(ctx: Helpers, snap: LeilaoSnap, playerId: string | null, n: number | null): Promise<LeilaoMoveResult> {
  const side = bidder(snap)
  const top = lowest(snap.leilaoBids)
  const bids = [...snap.leilaoBids, { side, playerId, n }]
  if (n === null) return startClues(ctx, snap, other(side), top!, { leilaoBids: bids })
  if (n === 1) return startClues(ctx, snap, side, 1, { leilaoBids: bids })
  await ctx.updateSnap({ leilaoBids: bids, turnExpiresAt: Date.now() + LEILAO_BID_SEC * 1000 })
  return NOTHING
}

function shuffled<T>(list: readonly T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
function dealTeams(ids: string[]): [LeilaoTeam, LeilaoTeam] {
  const mixed = shuffled(ids)
  const half = Math.ceil(mixed.length / 2)
  return [mixed.slice(0, half), mixed.slice(half)].map((playerIds) => ({ pivotId: playerIds[0], playerIds })) as [LeilaoTeam, LeilaoTeam]
}

const HOST_MOVES: Record<string, Phase> = { shuffle: 'leilaoTeams', begin: 'leilaoTeams', next: 'roundReveal', fix: 'roundReveal' }

/** Todas as jogadas. `moment` é a tela que a pessoa estava vendo. */
async function playLeilao(ctx: ModeActionContext): Promise<LeilaoMoveResult> {
  const snap = read(ctx.snap)
  const move = String(ctx.args.move)
  const fresh = ctx.args.moment === momentOf(snap)

  if (move in HOST_MOVES) {
    await assertHost(ctx)
    if (!fresh || ctx.phase !== HOST_MOVES[move]) return NOTHING
    if (move === 'shuffle') {
      await ctx.updateSnap({ leilaoTeams: dealTeams(snap.leilaoTeams.flatMap((t) => t.playerIds)) })
      return NOTHING
    }
    if (move === 'begin') return openWord(ctx, snap)
    if (move === 'next') return isOver(snap.leilaoHistory) ? finish(ctx) : openWord(ctx, snap)
    // `won` diz como deve ficar, então o pedido repetido não desfaz.
    const won: Side = ctx.args.won === 1 ? 1 : 0
    const last = snap.leilaoHistory.at(-1)!
    const hit = won === last.side
    await ctx.updateSnap({ leilaoHistory: [...snap.leilaoHistory.slice(0, -1), { ...last, won, hitAt: hit ? last.hitAt ?? last.of : null }] })
    return NOTHING
  }

  const side = sideOf(snap, ctx.playerId)
  if (side === null) throw new Error('Você não está nesta partida')

  if (move === 'pivot' || move === 'swap') {
    if (ctx.phase !== 'leilaoTeams') return NOTHING
    const teams = snap.leilaoTeams.map((t) => ({ ...t })) as [LeilaoTeam, LeilaoTeam]
    if (move === 'pivot') teams[side].pivotId = ctx.playerId
    else {
      const to: Side = ctx.args.to === 1 ? 1 : 0
      if (to === side) return NOTHING
      if (teams[side].playerIds.length <= MIN_TEAM) throw new Error('Seu time ficaria com gente de menos')
      teams[side].playerIds = teams[side].playerIds.filter((id) => id !== ctx.playerId)
      if (teams[side].pivotId === ctx.playerId) teams[side].pivotId = teams[side].playerIds[0]
      teams[to].playerIds = [...teams[to].playerIds, ctx.playerId]
    }
    await ctx.updateSnap({ leilaoTeams: teams })
    return NOTHING
  }

  if (isPivot(snap, ctx.playerId)) throw new Error('O pivô só escuta e chuta')

  // Duas pessoas do time tocando juntas: vale a primeira, e a outra não vira erro.
  if (move === 'bid' || move === 'doubt') {
    if (!fresh || ctx.phase !== 'leilaoBid') return NOTHING
    if (side !== bidder(snap)) throw new Error('A vez é do outro time')
    const top = lowest(snap.leilaoBids)
    if (move === 'doubt') {
      if (top === null) throw new Error('Ainda não tem lance pra duvidar')
      return bid(ctx, snap, ctx.playerId, null)
    }
    const n = Number(ctx.args.n)
    if (!Number.isInteger(n) || n < 1 || n > LEILAO_MAX_BID || (top !== null && n >= top)) throw new Error('O lance tem que ser menor')
    return bid(ctx, snap, ctx.playerId, n)
  }

  if (move === 'hit' || move === 'miss') {
    if (!fresh || ctx.phase !== 'leilaoClue') return NOTHING
    const playing = snap.leilaoPlaying!
    if (side !== playing.side) throw new Error('Quem marca é o time que está jogando')
    if (Date.now() < playing.startsAt) return NOTHING
    return move === 'hit' ? closeWord(ctx, snap, true) : miss(ctx, snap)
  }

  throw new Error('Jogada inválida')
}

/** O engine chama quando o prazo vence. Sem resposta, o time abre com o máximo ou duvida. */
async function skipPendingAnswers(ctx: ModeActionContext): Promise<LeilaoMoveResult> {
  const snap = read(ctx.snap)
  if (ctx.phase === 'leilaoBid') return bid(ctx, snap, null, snap.leilaoBids.length ? null : LEILAO_MAX_BID)
  if (ctx.phase === 'leilaoClue') return miss(ctx, snap)
  return NOTHING
}

async function getMyLeilao(ctx: ModeActionContext): Promise<LeilaoPrivate> {
  const snap = read(ctx.snap)
  const side = sideOf(snap, ctx.playerId)
  // Antes de começar os pivôs ainda podem trocar: ninguém vê a lista.
  return { words: side === null || isPivot(snap, ctx.playerId) || ctx.phase === 'leilaoTeams' ? null : snap.leilaoWords }
}

const draw = (pack: LeilaoPack, count: number, usedInRoom: string[], memory: DrawMemory) =>
  drawContent({ pool: wordsOf(pack), idOf: (w) => w.id, count, usedInRoom, memory })

async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const snap = read(ctx.snap)
  const gone = ctx.departedPlayerId
  const side = sideOf(snap, gone)
  if (side === null) return
  const wasPivot = isPivot(snap, gone)
  const teams = snap.leilaoTeams.map((t) => ({ ...t, playerIds: t.playerIds.filter((id) => id !== gone) })) as [LeilaoTeam, LeilaoTeam]
  const mine = teams[side]
  // Time desfalcado chama alguém do outro, que não seja o pivô.
  if (mine.playerIds.length < MIN_TEAM && teams[other(side)].playerIds.length > MIN_TEAM) {
    const from = teams[other(side)]
    const moved = from.playerIds.findLast((id) => id !== from.pivotId)!
    from.playerIds = from.playerIds.filter((id) => id !== moved)
    mine.playerIds = [...mine.playerIds, moved]
  }
  if (wasPivot) mine.pivotId = mine.playerIds[0] ?? gone
  const patch: Partial<LeilaoSnap> = { leilaoTeams: teams, leilaoEpoch: snap.leilaoEpoch + 1 }
  if (mine.playerIds.length < MIN_TEAM) { await ctx.updateSnap(patch); await finish(ctx); return }
  // O pivô novo já viu a lista: as palavras que faltam são trocadas.
  if (wasPivot && ctx.phase !== 'leilaoTeams') {
    const done = snap.leilaoHistory.length
    const drawn = draw(snap.leilaoPack, LEILAO_WORDS - done, snap.leilaoUsedIds, await ctx.drawMemory())
    Object.assign(patch, { leilaoWords: [...snap.leilaoWords.slice(0, done), ...drawn.items.map((w) => w.text)], leilaoUsedIds: drawn.usedInRoom })
    await ctx.updateRoomConfig({ leilaoUsedIds: drawn.usedInRoom })
    if (ctx.phase === 'leilaoBid' || ctx.phase === 'leilaoClue') { await openWord(ctx, { ...snap, ...patch }, patch); return }
  }
  await ctx.updateSnap(patch)
}

function highlightsOf(snap: LeilaoSnap) {
  const hits = snap.leilaoHistory.filter((h) => h.hitAt !== null).sort((a, b) => a.hitAt! - b.hitAt! || a.of - b.of)
  return {
    /** O acerto com menos dicas, se foi um só. */
    best: hits[0] && hits[0].hitAt !== hits[1]?.hitAt ? hits[0] : null,
    /** Palavras que cada time ganhou porque o outro prometeu e não cumpriu. */
    doubts: ([0, 1] as const).map((side) => snap.leilaoStyle === 'leilao' ? snap.leilaoHistory.filter((h) => h.won === side && h.side !== side).map((h) => h.word) : []),
  }
}

function publicState({ snap: raw, phase }: ModePublicStateContext) {
  const snap = read(raw)
  return {
    leilao: {
      moment: momentOf(snap),
      style: snap.leilaoStyle,
      clueSec: snap.leilaoClueSec,
      teams: snap.leilaoTeams,
      scores: scoreOf(snap.leilaoHistory),
      /** De 1 a 7. Na revelação, a que acabou de sair. */
      wordNo: Math.min(LEILAO_WORDS, snap.leilaoHistory.length + (phase === 'roundReveal' || phase === 'reveal' ? 0 : 1)),
      bids: snap.leilaoBids,
      top: lowest(snap.leilaoBids),
      turn: phase === 'leilaoBid' ? bidder(snap) : null,
      playing: snap.leilaoPlaying && { ...snap.leilaoPlaying, pivotId: snap.leilaoTeams[snap.leilaoPlaying.side].pivotId },
      /** Só palavras que já foram jogadas. */
      history: snap.leilaoHistory,
      over: isOver(snap.leilaoHistory),
      highlights: phase === 'reveal' ? highlightsOf(snap) : null,
    },
  }
}
export type LeilaoState = ReturnType<typeof publicState>['leilao']

export const quemDaMenosMode: GameMode = {
  id: 'quem-da-menos',
  name: 'Quem Dá Menos',
  description: 'Dois times leiloam: quem faz o pivô acertar com menos dicas?',
  minPlayers: MIN_PLAYERS,
  maxPlayers: 16,
  defaultImpostors: 0,

  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'leilaoTeams', 'leilaoBid', 'leilaoClue', 'roundReveal', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    const ids = ctx.players.map((p) => p.id)
    const pack = packOf(ctx.config.leilaoPack)
    const drawn = draw(pack, LEILAO_WORDS, (ctx.roomConfig.leilaoUsedIds as string[] | undefined) ?? [], ctx.memory)
    const assignments: RoleAssignment[] = ids.map((playerId) => ({ playerId, role: 'player', isDealer: false, secret: {} }))
    const snap: LeilaoSnap = {
      leilaoStyle: leilaoStyleOf(ctx.config.leilaoStyle),
      leilaoPack: pack,
      leilaoClueSec: secondsOf(ctx.config.leilaoClueSec),
      leilaoTeams: dealTeams(ids),
      leilaoWords: shuffled(drawn.items.map((w) => w.text)),
      leilaoUsedIds: drawn.usedInRoom,
      leilaoFirst: Math.random() < 0.5 ? 0 : 1,
      leilaoBids: [],
      leilaoPlaying: null,
      leilaoHistory: [],
      leilaoEpoch: 0,
    }
    return { assignments, meta: snap as unknown as Record<string, unknown>, roomConfigPatch: { leilaoUsedIds: drawn.usedInRoom } }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const snap = read(ctx.config)
    const [a, b] = scoreOf(snap.leilaoHistory)
    const base = { impostorIds: [], eliminatedId: null }
    if (a === b) return { ...base, winner: 'none', reason: a ? `Empate em ${a} a ${b}` : 'Ninguém fez ponto' }
    return { ...base, winner: 'players', reason: `${Math.max(a, b)} a ${Math.min(a, b)}`, winnerPlayerIds: snap.leilaoTeams[a > b ? 0 : 1].playerIds }
  },

  actions: { playLeilao, getMyLeilao, skipPendingAnswers },
  onPlayerLeft,
  publicState,
}
