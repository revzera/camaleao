import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
} from '../types'
import { drawOncaCard, type OncaCard } from '../content/library/amigo-da-onca'
import { computeAwards, mostVoted, type OncaAward, type OncaRound } from './amigo-da-onca-awards'

// Regras: docs/amigo-da-onca.md. Tudo no configSnap leva o prefixo `onca`.
//
// A fase de voto se chama `cardVoting`, e não `voting`, de propósito: `voting`
// é a votação de impostor do engine (tabela Vote, sem voto em si mesmo, 30s de
// prazo e "avançar" que encerra a partida).

const REVOTE_MS = 10_000
const MIN_ACTIVE = 3
export const ONCA_GOALS = [4, 5, 7]
/** Leitor que saiu da sala: quem lê passa a ser o host, seja quem for. */
const HOST_READS = 'host'

interface OncaSnap {
  oncaAdult: boolean
  oncaGoal: number
  /** null = todo mundo vê a carta ao mesmo tempo. */
  oncaReader: string | null
  /** Meias cartas por jogador. */
  oncaScores: Record<string, number>
  oncaDeparted: string[]
  oncaRoundIndex: number
  oncaCard: OncaCard
  oncaVotes: Record<string, string>
  oncaSwitches: Record<string, number>
  /** Preenchido só na revota: entre quem ela é, e a votação que empatou. */
  oncaRevote: { candidates: string[]; firstVotes: Record<string, string> } | null
  oncaHistory: OncaRound[]
  oncaUsedCardIds: string[]
}

type Phase = 'cardReading' | 'cardVoting' | 'roundReveal' | 'reveal'
type PhaseResult = { phaseChanged: Phase | null }
type Helpers = ModeRuntimeHelpers & { gameId: string }

const read = (snap: Record<string, unknown>) => snap as unknown as OncaSnap

function activeIds(snap: OncaSnap): string[] {
  const gone = new Set(snap.oncaDeparted)
  return Object.keys(snap.oncaScores).filter((id) => !gone.has(id))
}

const phaseAfterCard = (snap: Pick<OncaSnap, 'oncaReader'>): Phase =>
  snap.oncaReader ? 'cardReading' : 'cardVoting'

async function hostId(ctx: Helpers): Promise<string | null> {
  const game = await ctx.db.game.findUnique({
    where: { id: ctx.gameId },
    select: { room: { select: { hostPlayerId: true } } },
  })
  return game?.room.hostPlayerId ?? null
}

/** Entrega a carta: inteira pra um, meia pra cada um se for mais de um. */
async function award(ctx: Helpers, snap: OncaSnap, winners: string[], firstVotes: Record<string, string>): Promise<PhaseResult> {
  const each = winners.length === 1 ? 2 : 1
  const scores = { ...snap.oncaScores }
  for (const id of winners) scores[id] = (scores[id] ?? 0) + each
  const round: OncaRound = {
    cardId: snap.oncaCard.id,
    text: snap.oncaCard.text,
    theme: snap.oncaCard.theme,
    votes: firstVotes,
    shares: Object.fromEntries(winners.map((id) => [id, each])),
  }
  await ctx.updateSnap({
    oncaScores: scores,
    oncaVotes: {},
    oncaRevote: null,
    oncaHistory: [...snap.oncaHistory, round],
    turnExpiresAt: undefined,
  })
  await ctx.updatePhase('roundReveal')
  return { phaseChanged: 'roundReveal' }
}

/** Apura o que foi votado até aqui. */
async function closeVoting(ctx: Helpers, snap: OncaSnap): Promise<PhaseResult> {
  const top = mostVoted(snap.oncaVotes)

  if (snap.oncaRevote) {
    // Revota sem nenhum voto mantém o empate.
    const winners = top.length > 0 ? top : snap.oncaRevote.candidates
    return award(ctx, snap, winners, snap.oncaRevote.firstVotes)
  }

  if (top.length === 0) throw new Error('Ninguém votou ainda')
  if (top.length === 1) return award(ctx, snap, top, snap.oncaVotes)

  await ctx.updateSnap({
    oncaRevote: { candidates: top, firstVotes: snap.oncaVotes },
    oncaVotes: {},
    turnExpiresAt: Date.now() + REVOTE_MS,
  })
  return { phaseChanged: 'cardVoting' }
}

async function submitCardVote(ctx: ModeActionContext): Promise<PhaseResult> {
  if (ctx.phase !== 'cardVoting') throw new Error('A votação já fechou')
  const snap = read(ctx.snap)
  const targetId = String(ctx.args.targetId ?? '')
  const active = activeIds(snap)
  if (!active.includes(ctx.playerId)) throw new Error('Você não está nesta partida')
  // O voto diz de qual votação ele é: um toque atrasado da carta anterior não
  // pode valer na carta nova, nem na revota.
  if (ctx.args.ballot !== ballotOf(snap)) throw new Error('Essa votação já fechou')
  const options = snap.oncaRevote ? snap.oncaRevote.candidates : active
  if (!options.includes(targetId)) throw new Error('Essa pessoa não está na votação')

  const previous = snap.oncaVotes[ctx.playerId]
  if (previous === targetId) return { phaseChanged: null }
  const votes = { ...snap.oncaVotes, [ctx.playerId]: targetId }
  const patch: Partial<OncaSnap> = { oncaVotes: votes }
  if (previous) {
    patch.oncaSwitches = {
      ...snap.oncaSwitches,
      [ctx.playerId]: (snap.oncaSwitches[ctx.playerId] ?? 0) + 1,
    }
  }
  await ctx.updateSnap(patch)

  if (!active.every((id) => votes[id])) return { phaseChanged: null }
  return closeVoting(ctx, { ...snap, ...patch })
}

/** Identifica a votação aberta: carta + se é revota. */
const ballotOf = (snap: OncaSnap) => `${snap.oncaRoundIndex}${snap.oncaRevote ? 'r' : ''}`

/** Quem lê libera a votação. O host também pode, caso o leitor suma. */
async function releaseCard(ctx: ModeActionContext): Promise<PhaseResult> {
  if (ctx.phase !== 'cardReading') return { phaseChanged: null }
  const snap = read(ctx.snap)
  if (ctx.playerId !== snap.oncaReader && ctx.playerId !== (await hostId(ctx))) {
    throw new Error('Só quem lê a carta pode liberar a votação')
  }
  await ctx.updatePhase('cardVoting')
  return { phaseChanged: 'cardVoting' }
}

/** O que só este jogador pode ver: o próprio voto e, se for o leitor, a carta. */
async function getMyCard(ctx: ModeActionContext): Promise<{ vote: string | null; card: OncaCard | null }> {
  const snap = read(ctx.snap)
  let reads = false
  if (ctx.phase === 'cardReading') {
    reads = snap.oncaReader === HOST_READS
      ? ctx.playerId === (await hostId(ctx))
      : ctx.playerId === snap.oncaReader
  }
  return { vote: snap.oncaVotes[ctx.playerId] ?? null, card: reads ? snap.oncaCard : null }
}

/** Host fecha a votação sem esperar quem falta. Também roda no fim da revota. */
async function skipPendingAnswers(ctx: ModeActionContext): Promise<PhaseResult> {
  if (ctx.phase !== 'cardVoting') throw new Error('Não há votação aberta')
  return closeVoting(ctx, read(ctx.snap))
}

const leaders = (snap: OncaSnap) => activeIds(snap).filter((id) => snap.oncaScores[id] >= snap.oncaGoal * 2)

async function finish(ctx: Helpers, snap: OncaSnap): Promise<PhaseResult> {
  const active = activeIds(snap)
  const awards: OncaAward[] = computeAwards(active, snap.oncaHistory, snap.oncaSwitches)
  await ctx.finalizeReveal({ extra: { oncaAwards: awards } })
  return { phaseChanged: 'reveal' }
}

/** Sai da carta atual: encerra se alguém bateu a meta, senão compra outra. */
async function nextCard(ctx: Helpers, snap: OncaSnap): Promise<PhaseResult> {
  if (leaders(snap).length > 0) return finish(ctx, snap)

  const { card, usedIds } = drawOncaCard(snap.oncaAdult, snap.oncaUsedCardIds)
  const phase = phaseAfterCard(snap)
  await ctx.updateSnap({
    oncaCard: card,
    oncaUsedCardIds: usedIds,
    oncaRoundIndex: snap.oncaRoundIndex + 1,
    oncaVotes: {},
    oncaRevote: null,
    turnExpiresAt: undefined,
  })
  await ctx.updateRoomConfig({ oncaUsedCardIds: usedIds })
  await ctx.updatePhase(phase)
  return { phaseChanged: phase }
}

async function advanceReveal(ctx: ModeActionContext): Promise<PhaseResult> {
  if (ctx.phase !== 'roundReveal') return { phaseChanged: null }
  return nextCard(ctx, read(ctx.snap))
}

async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const before = read(ctx.snap)
  const gone = ctx.departedPlayerId
  // Quem tinha votado em quem saiu vota de novo.
  const votes = Object.fromEntries(
    Object.entries(before.oncaVotes).filter(([voter, target]) => voter !== gone && target !== gone),
  )
  const patch: Partial<OncaSnap> = {
    oncaDeparted: [...new Set([...before.oncaDeparted, gone])],
    oncaVotes: votes,
    ...(before.oncaReader === gone ? { oncaReader: HOST_READS } : {}),
    ...(before.oncaRevote
      ? { oncaRevote: { ...before.oncaRevote, candidates: before.oncaRevote.candidates.filter((id) => id !== gone) } }
      : {}),
  }
  const snap: OncaSnap = { ...before, ...patch }
  await ctx.updateSnap(patch)

  const active = activeIds(snap)
  if (active.length < MIN_ACTIVE) {
    await finish(ctx, snap)
    return
  }
  if (ctx.phase !== 'cardVoting') return

  if (snap.oncaRevote) {
    const { candidates, firstVotes } = snap.oncaRevote
    if (candidates.length === 0) { await nextCard(ctx, snap); return }
    if (candidates.length === 1) { await award(ctx, snap, candidates, firstVotes); return }
  }
  if (active.every((id) => votes[id])) await closeVoting(ctx, snap)
}

/** O que a sala inteira pode ver. Durante o voto, só QUEM já votou, nunca em
 *  quem; durante a leitura, nem a carta. */
function publicState({ snap: raw, phase, hostPlayerId }: ModePublicStateContext) {
  const snap = read(raw)
  const lastRound = phase === 'roundReveal' ? snap.oncaHistory.at(-1) ?? null : null
  return {
    onca: {
      goal: snap.oncaGoal,
      scores: snap.oncaScores,
      activePlayerIds: activeIds(snap),
      roundNumber: snap.oncaRoundIndex + 1,
      ballot: ballotOf(snap),
      readerId: snap.oncaReader === HOST_READS ? hostPlayerId : snap.oncaReader,
      card: phase === 'cardReading' ? null : { text: snap.oncaCard.text, theme: snap.oncaCard.theme },
      votedPlayerIds: Object.keys(snap.oncaVotes),
      revoteCandidates: snap.oncaRevote?.candidates ?? null,
      lastRound,
      hasWinner: phase === 'roundReveal' && leaders(snap).length > 0,
    },
  }
}

export const amigoDaOncaMode: GameMode = {
  id: 'amigo-da-onca',
  name: 'Amigo da Onça',
  description: 'Uma carta pergunta quem da roda faria aquilo. O mais votado leva a carta.',
  minPlayers: MIN_ACTIVE,
  maxPlayers: 20,
  defaultImpostors: 0,

  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'cardReading', 'cardVoting', 'roundReveal', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    const adult = ctx.config.oncaAdult === true
    const goal = ONCA_GOALS.includes(ctx.config.oncaGoal as number) ? (ctx.config.oncaGoal as number) : 5
    const wanted = (ctx.config.oncaReaderId as string | null | undefined) ?? null
    // O leitor escolhido no lobby pode ter saído antes do início.
    const reader = wanted === null ? null : ctx.players.some((p) => p.id === wanted) ? wanted : HOST_READS
    const { card, usedIds } = drawOncaCard(adult, (ctx.roomConfig.oncaUsedCardIds as string[] | undefined) ?? [])

    const assignments: RoleAssignment[] = ctx.players.map((p) => ({
      playerId: p.id, role: 'player', isDealer: false, secret: {},
    }))
    const snap: OncaSnap = {
      oncaAdult: adult,
      oncaGoal: goal,
      oncaReader: reader,
      oncaScores: Object.fromEntries(ctx.players.map((p) => [p.id, 0])),
      oncaDeparted: [],
      oncaRoundIndex: 0,
      oncaCard: card,
      oncaVotes: {},
      oncaSwitches: {},
      oncaRevote: null,
      oncaHistory: [],
      oncaUsedCardIds: usedIds,
    }
    return {
      assignments,
      meta: snap as unknown as Record<string, unknown>,
      roomConfigPatch: { oncaUsedCardIds: usedIds },
      firstPhase: phaseAfterCard(snap),
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const snap = read(ctx.config)
    const active = activeIds(snap)
    const best = Math.max(0, ...active.map((id) => snap.oncaScores[id]))
    if (best === 0) {
      return { winner: 'none', impostorIds: [], eliminatedId: null, reason: 'Ninguém levou carta' }
    }
    const winners = active.filter((id) => snap.oncaScores[id] === best)
    return {
      winner: 'players',
      impostorIds: [],
      eliminatedId: null,
      reason: winners.length === 1 ? 'Amigo da Onça oficial' : 'Amigos da Onça oficiais',
      winnerPlayerIds: winners,
    }
  },

  actions: { submitCardVote, releaseCard, getMyCard, skipPendingAnswers, advanceReveal },
  onPlayerLeft,
  publicState,
}
