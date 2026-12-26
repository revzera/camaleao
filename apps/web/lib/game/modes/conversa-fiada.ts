import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
} from '../types'
import { drawContent, type DrawMemory } from '../content/draw'
import { normalize } from '../content/library/fuzzy-match'
import { fiadaWords, type FiadaWord } from '../content/library/conversa-fiada'
import {
  DEFAULT_ROUNDS, DEFAULT_TIME, FIADA_ROUNDS, FIADA_TIMES, MAX_TEXT, VOTE_SEC, polish, sameAsTruth, sameText,
} from './conversa-fiada-rules'

// Regras: docs/conversa-fiada.md. Tudo no configSnap leva o prefixo `fiada`.
//
// Fases reaproveitadas, todas com prazo em `turnExpiresAt`: `answering` (todos
// escrevem), `cardVoting` (todos votam) e `roundReveal`. Nunca `voting`, que é
// a votação de impostor do engine.

const MIN_PLAYERS = 3
const MAX_PLAYERS = 12
const TRUTH_POINTS = 2

interface Option {
  text: string
  truth: boolean
  /** Vazio só na verdadeira que ninguém escreveu. */
  authorIds: string[]
}

export interface FiadaRound {
  word: string
  kind: FiadaWord['kind']
  options: (Option & { number: number; voterIds: string[] })[]
  /** Pontos desta palavra. Só quem ganhou algum aparece. */
  gains: Record<string, number>
}

interface FiadaSnap {
  fiadaRoundCount: number
  fiadaTimeSec: number
  fiadaScores: Record<string, number>
  fiadaDeparted: string[]
  fiadaRoundIndex: number
  fiadaWord: FiadaWord
  fiadaTexts: Record<string, string>
  /** Na ordem em que aparecem na votação. */
  fiadaOptions: Option[]
  /** Quem votou em qual opção (posição em `fiadaOptions`). */
  fiadaVotes: Record<string, number>
  fiadaHistory: FiadaRound[]
  fiadaUsedWordIds: string[]
}

export interface FiadaState {
  roundNumber: number
  roundCount: number
  /** Palavra + etapa em que a sala está. Toda jogada leva o que a pessoa via. */
  moment: string
  word: string
  kind: FiadaWord['kind']
  scores: Record<string, number>
  activePlayerIds: string[]
  /** De quem se espera alguma coisa agora, e quem já fez. */
  expectedIds: string[]
  doneIds: string[]
  /** Só na votação, e nunca com autor nem com qual é a verdadeira. */
  options: { number: number; text: string }[] | null
  lastRound: FiadaRound | null
  isLast: boolean
  /** Só no fim: a invenção que enganou mais gente. */
  bestLie: { word: string; text: string; authorIds: string[]; fooled: number } | null
}

/** O que só esta pessoa pode ver. */
export interface FiadaPrivate {
  text: string | null
  /** A opção que tem o texto dela. Não diz se juntou com a verdadeira. */
  mine: number | null
  vote: number | null
}

type Phase = 'answering' | 'cardVoting' | 'roundReveal' | 'reveal'
type PhaseResult = { phaseChanged: Phase | null }
type Helpers = ModeRuntimeHelpers & { gameId: string }

const read = (snap: Record<string, unknown>) => snap as unknown as FiadaSnap
const NOTHING: PhaseResult = { phaseChanged: null }

function activeIds(snap: FiadaSnap): string[] {
  const gone = new Set(snap.fiadaDeparted)
  return Object.keys(snap.fiadaScores).filter((id) => !gone.has(id))
}

const momentOf = (snap: FiadaSnap, phase: string) => `${snap.fiadaRoundIndex}:${phase}`

/** Quem ainda tem uma escolha de verdade: ninguém vota no próprio texto, e
 *  sobrar uma opção só não é escolha. */
const voterIds = (snap: FiadaSnap) =>
  activeIds(snap).filter((id) => snap.fiadaOptions.filter((o) => !o.authorIds.includes(id)).length > 1)

const deadline = (sec: number) => (sec > 0 ? Date.now() + sec * 1000 : undefined)

function shuffle<T>(list: T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Junta os textos iguais (com a verdadeira ou entre si) e embaralha. */
function buildOptions(snap: FiadaSnap): Option[] {
  const truth: Option = { text: polish(snap.fiadaWord.definition), truth: true, authorIds: [] }
  const lies: Option[] = []
  for (const [id, text] of Object.entries(snap.fiadaTexts)) {
    const same = sameAsTruth(text, snap.fiadaWord) ? truth : lies.find((o) => sameText(o.text, text))
    if (same) same.authorIds.push(id)
    else lies.push({ text, truth: false, authorIds: [id] })
  }
  return shuffle([truth, ...lies])
}

/** Fecha a escrita. Sem ninguém com o que escolher, pula direto pra revelação. */
async function closeWriting(ctx: Helpers, snap: FiadaSnap): Promise<PhaseResult> {
  const next: FiadaSnap = { ...snap, fiadaOptions: buildOptions(snap), fiadaVotes: {} }
  if (voterIds(next).length === 0) return closeVoting(ctx, next)
  await ctx.updateSnap({
    fiadaOptions: next.fiadaOptions,
    fiadaVotes: {},
    turnExpiresAt: snap.fiadaTimeSec > 0 ? deadline(VOTE_SEC) : undefined,
  })
  await ctx.updatePhase('cardVoting')
  return { phaseChanged: 'cardVoting' }
}

async function closeVoting(ctx: Helpers, snap: FiadaSnap): Promise<PhaseResult> {
  const gains: Record<string, number> = {}
  const give = (id: string, points: number) => { if (points > 0) gains[id] = (gains[id] ?? 0) + points }
  const options = snap.fiadaOptions.map((option, i) => {
    const voters = Object.keys(snap.fiadaVotes).filter((id) => snap.fiadaVotes[id] === i)
    if (option.truth) for (const id of [...voters, ...option.authorIds]) give(id, TRUTH_POINTS)
    else for (const id of option.authorIds) give(id, voters.length)
    return { ...option, number: i + 1, voterIds: voters }
  })
  const scores = { ...snap.fiadaScores }
  for (const [id, points] of Object.entries(gains)) scores[id] = (scores[id] ?? 0) + points
  const round: FiadaRound = { word: snap.fiadaWord.word, kind: snap.fiadaWord.kind, options, gains }
  await ctx.updateSnap({
    fiadaOptions: snap.fiadaOptions,
    fiadaVotes: snap.fiadaVotes,
    fiadaScores: scores,
    fiadaHistory: [...snap.fiadaHistory, round],
    turnExpiresAt: undefined,
  })
  await ctx.updatePhase('roundReveal')
  return { phaseChanged: 'roundReveal' }
}

async function write(ctx: ModeActionContext, snap: FiadaSnap): Promise<PhaseResult> {
  const text = polish(String(ctx.args.text ?? ''))
  // Repetição do pedido que fechou a escrita: já valeu.
  if (ctx.phase !== 'answering' && snap.fiadaTexts[ctx.playerId] === text) return NOTHING
  if (ctx.phase !== 'answering') throw new Error('O tempo de escrever acabou')
  if (!normalize(text)) throw new Error('Escreva a definição com palavras')
  if (text.length > MAX_TEXT) throw new Error(`Use até ${MAX_TEXT} letras`)
  if (snap.fiadaTexts[ctx.playerId] === text) return NOTHING

  const texts = { ...snap.fiadaTexts, [ctx.playerId]: text }
  await ctx.updateSnap({ fiadaTexts: texts })
  if (!activeIds(snap).every((id) => texts[id])) return NOTHING
  return closeWriting(ctx, { ...snap, fiadaTexts: texts })
}

async function vote(ctx: ModeActionContext, snap: FiadaSnap): Promise<PhaseResult> {
  const index = Number(ctx.args.option) - 1
  if (snap.fiadaVotes[ctx.playerId] === index) return NOTHING
  if (ctx.phase !== 'cardVoting') throw new Error('A votação já fechou')
  const option = snap.fiadaOptions[index]
  if (!option) throw new Error('Essa definição não está na votação')
  if (option.authorIds.includes(ctx.playerId)) throw new Error('Essa é a sua. Vote em outra')
  const voters = voterIds(snap)
  if (!voters.includes(ctx.playerId)) throw new Error('Nesta palavra você só assiste')

  const votes = { ...snap.fiadaVotes, [ctx.playerId]: index }
  await ctx.updateSnap({ fiadaVotes: votes })
  if (!voters.every((id) => id in votes)) return NOTHING
  return closeVoting(ctx, { ...snap, fiadaVotes: votes })
}

function closePhase(ctx: ModeActionContext, snap: FiadaSnap): Promise<PhaseResult> {
  if (ctx.phase === 'answering') return closeWriting(ctx, snap)
  if (ctx.phase === 'cardVoting') return closeVoting(ctx, snap)
  throw new Error('Não há nada pra fechar')
}

function drawWord(usedInRoom: string[], memory: DrawMemory) {
  const drawn = drawContent({ pool: fiadaWords, idOf: (w) => w.id, usedInRoom, memory })
  return { word: drawn.items[0], usedIds: drawn.usedInRoom }
}

const isLast = (snap: FiadaSnap) => snap.fiadaRoundIndex + 1 >= snap.fiadaRoundCount

async function nextWord(ctx: Helpers, snap: FiadaSnap): Promise<PhaseResult> {
  if (isLast(snap)) {
    await ctx.finalizeReveal()
    return { phaseChanged: 'reveal' }
  }
  const { word, usedIds } = drawWord(snap.fiadaUsedWordIds, await ctx.drawMemory())
  await ctx.updateSnap({
    fiadaRoundIndex: snap.fiadaRoundIndex + 1,
    fiadaWord: word,
    fiadaUsedWordIds: usedIds,
    fiadaTexts: {},
    fiadaOptions: [],
    fiadaVotes: {},
    turnExpiresAt: deadline(snap.fiadaTimeSec),
  })
  await ctx.updateRoomConfig({ fiadaUsedWordIds: usedIds })
  await ctx.updatePhase('answering')
  return { phaseChanged: 'answering' }
}

async function assertHost(ctx: ModeActionContext) {
  const game = await ctx.db.game.findUnique({ where: { id: ctx.gameId }, select: { room: { select: { hostPlayerId: true } } } })
  if (!ctx.playerId || game?.room.hostPlayerId !== ctx.playerId) throw new Error('Só o host pode fazer isso')
}

/** Todas as jogadas do modo. `moment` é a tela em que a pessoa tocou: toque
 *  repetido ou atrasado não vale na etapa seguinte. */
async function playFiada(ctx: ModeActionContext): Promise<PhaseResult> {
  const snap = read(ctx.snap)
  const { move, moment } = ctx.args
  if (move === 'write' || move === 'vote') {
    if (!activeIds(snap).includes(ctx.playerId)) throw new Error('Você não está nesta partida')
    if (Number(String(moment).split(':')[0]) !== snap.fiadaRoundIndex) throw new Error('Essa palavra já passou')
    return move === 'write' ? write(ctx, snap) : vote(ctx, snap)
  }
  await assertHost(ctx)
  if (moment !== momentOf(snap, ctx.phase)) return NOTHING
  if (move === 'close') return closePhase(ctx, snap)
  if (move === 'next' && ctx.phase === 'roundReveal') return nextWord(ctx, snap)
  throw new Error('Jogada inválida')
}

/** O engine chama quando o prazo vence. Nunca falha por falta de gente. */
const skipPendingAnswers = (ctx: ModeActionContext) => closePhase(ctx, read(ctx.snap))

async function getMyFiada(ctx: ModeActionContext): Promise<FiadaPrivate> {
  const snap = read(ctx.snap)
  const mine = snap.fiadaOptions.findIndex((o) => o.authorIds.includes(ctx.playerId))
  const voted = snap.fiadaVotes[ctx.playerId]
  return {
    text: snap.fiadaTexts[ctx.playerId] ?? null,
    mine: mine < 0 ? null : mine + 1,
    vote: voted === undefined ? null : voted + 1,
  }
}

async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const before = read(ctx.snap)
  const gone = ctx.departedPlayerId
  const without = <T>(record: Record<string, T>) => Object.fromEntries(Object.entries(record).filter(([id]) => id !== gone))
  const patch: Partial<FiadaSnap> = { fiadaDeparted: [...new Set([...before.fiadaDeparted, gone])] }
  // Antes da votação o texto sai junto. Depois, a opção fica: sumir da lista
  // diria quem escreveu.
  if (ctx.phase === 'answering') patch.fiadaTexts = without(before.fiadaTexts)
  if (ctx.phase === 'cardVoting') patch.fiadaVotes = without(before.fiadaVotes)
  const snap: FiadaSnap = { ...before, ...patch }
  await ctx.updateSnap(patch as Record<string, unknown>)

  const active = activeIds(snap)
  if (active.length < MIN_PLAYERS) { await ctx.finalizeReveal(); return }
  if (ctx.phase === 'answering' && active.every((id) => snap.fiadaTexts[id])) await closeWriting(ctx, snap)
  if (ctx.phase === 'cardVoting' && voterIds(snap).every((id) => id in snap.fiadaVotes)) await closeVoting(ctx, snap)
}

function bestLieOf(snap: FiadaSnap): FiadaState['bestLie'] {
  let best: FiadaState['bestLie'] = null
  for (const { word, options } of snap.fiadaHistory) {
    for (const { truth, text, authorIds, voterIds: fooled } of options) {
      if (!truth && fooled.length > (best?.fooled ?? 0)) best = { word, text, authorIds, fooled: fooled.length }
    }
  }
  return best
}

/** O que a sala inteira pode ver. Escrevendo, só QUEM já escreveu. Votando, os
 *  textos sem autor e quem já votou, nunca em qual. */
function publicState({ snap: raw, phase }: ModePublicStateContext): { fiada: FiadaState } {
  const snap = read(raw)
  const voting = phase === 'cardVoting'
  const expected = phase === 'answering' ? activeIds(snap) : voting ? voterIds(snap) : []
  const done: Record<string, unknown> = voting ? snap.fiadaVotes : snap.fiadaTexts
  return {
    fiada: {
      roundNumber: snap.fiadaRoundIndex + 1,
      roundCount: snap.fiadaRoundCount,
      moment: momentOf(snap, phase),
      word: snap.fiadaWord.word,
      kind: snap.fiadaWord.kind,
      scores: snap.fiadaScores,
      activePlayerIds: activeIds(snap),
      expectedIds: expected,
      doneIds: expected.filter((id) => id in done),
      options: voting ? snap.fiadaOptions.map((o, i) => ({ number: i + 1, text: o.text })) : null,
      lastRound: phase === 'roundReveal' ? snap.fiadaHistory.at(-1) ?? null : null,
      isLast: isLast(snap),
      bestLie: phase === 'reveal' ? bestLieOf(snap) : null,
    },
  }
}

export const conversaFiadaMode: GameMode = {
  id: 'conversa-fiada',
  name: 'Conversa Fiada',
  description: 'Uma palavra rara. Todos inventam a definição, e só uma é a verdadeira.',
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  defaultImpostors: 0,

  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'answering', 'cardVoting', 'roundReveal', 'reveal'],

  shownContent({ snap }) {
    return [{ id: read(snap).fiadaWord.id }]
  },

  setup(ctx: SetupContext): SetupResult {
    if (ctx.players.length > MAX_PLAYERS) throw new Error(`Este jogo vai até ${MAX_PLAYERS} pessoas`)
    const pick = (value: unknown, allowed: number[], fallback: number) => (allowed.includes(value as number) ? (value as number) : fallback)
    const timeSec = pick(ctx.config.answerTimeSec, FIADA_TIMES, DEFAULT_TIME)
    const { word, usedIds } = drawWord((ctx.roomConfig.fiadaUsedWordIds as string[] | undefined) ?? [], ctx.memory)
    const assignments: RoleAssignment[] = ctx.players.map((p) => ({ playerId: p.id, role: 'player', isDealer: false, secret: {} }))
    const snap: FiadaSnap = {
      fiadaRoundCount: pick(ctx.config.rounds, FIADA_ROUNDS, DEFAULT_ROUNDS),
      fiadaTimeSec: timeSec,
      fiadaScores: Object.fromEntries(ctx.players.map((p) => [p.id, 0])),
      fiadaDeparted: [],
      fiadaRoundIndex: 0,
      fiadaWord: word,
      fiadaTexts: {},
      fiadaOptions: [],
      fiadaVotes: {},
      fiadaHistory: [],
      fiadaUsedWordIds: usedIds,
    }
    return {
      assignments,
      meta: { ...snap, answerTimeSec: timeSec, turnExpiresAt: deadline(timeSec) },
      roomConfigPatch: { fiadaUsedWordIds: usedIds },
      firstPhase: 'answering',
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const snap = read(ctx.config)
    const active = activeIds(snap)
    const best = Math.max(0, ...active.map((id) => snap.fiadaScores[id]))
    if (best === 0) return { winner: 'none', impostorIds: [], eliminatedId: null, reason: 'Ninguém fez ponto' }
    const winners = active.filter((id) => snap.fiadaScores[id] === best)
    return {
      winner: 'players',
      impostorIds: [],
      eliminatedId: null,
      reason: winners.length === 1 ? 'A melhor lábia da mesa' : 'As melhores lábias da mesa',
      winnerPlayerIds: winners,
    }
  },

  actions: { playFiada, getMyFiada, skipPendingAnswers },
  onPlayerLeft,
  publicState,
}
