import type {
  GameMode, ModeActionContext, ModePlayerLeftContext, ModePublicStateContext, ModeRuntimeHelpers,
  OutcomeContext, SetupContext, SetupResult,
} from '../types'
import { drawContent, type DrawMemory } from '../content/draw'
import { PAWN_IDS, type PawnId } from '../content/pistas-pawns'
import { pistasCards } from '../content/library/pistas'
import type { PistasTheme } from '../content/library/pistas/card'
import {
  CLUES_PER_CARD, MAX_HAND, PISTAS_GOALS, START_HAND, defaultJudge, guesserPoints, isRightAnswer,
  mediatorPoints, nextInOrder, randomPower, shuffled, type GuessRule, type JudgeRule, type Power,
} from './pistas-rules'

// Regras: docs/pistas.md. Tudo no configSnap leva o prefixo `pis`.

const UNDO_MS = 4_000
const CONTEST_MS = 5_000
const HOST_ONLY = 'Só o host pode fazer isso'

export interface PistasGuess { playerId: string; text: string | null }

/** Como a última carta terminou. Vai inteiro pro estado público. */
export interface PistasOutcome {
  cardNumber: number
  theme: PistasTheme
  answer: string
  opened: number
  winnerId: string | null
  points: number
  doubled: boolean
  mediatorId: string | null
  mediatorPoints: number
  /** A contestação foi votada e não valeu. */
  contestLostBy: string | null
  /** Casa de cada um antes desta carta: é de onde o boneco sai andando. */
  before: Record<string, number>
}

interface PistasSnap {
  pisGuessRule: GuessRule
  pisJudge: JudgeRule
  pisPowersOn: boolean
  pisGoal: number
  /** No online os chutes são escritos, mesmo com mediador. */
  pisTyping: boolean

  pisOrder: string[]
  pisDeparted: string[]
  pisScores: Record<string, number>
  /** SEGREDO: só a quantidade é pública. */
  pisHands: Record<string, Power[]>

  pisCardNumber: number
  /** SEGREDO até a carta acabar. */
  pisCardId: string
  /** SEGREDO: quais das 13 pistas estão atrás de cada um dos 10 números. */
  pisClues: number[]
  /** Números abertos, na ordem em que abriram. */
  pisOpened: number[]
  pisMediatorId: string | null
  pisStarterId: string
  /** De quem é a vez de abrir pista. */
  pisPickerId: string
  /** Quem abriu a pista atual: a vez roda a partir daqui. */
  pisOpenerId: string
  /** Chutes que cada um ainda tem na pista atual. Fora daqui = não chuta nela. */
  pisLeft: Record<string, number>
  pisGuesses: PistasGuess[]
  pisSwapped: boolean
  pisUsedPower: string[]
  pisDoubled: string[]
  pisFrozen: string[]
  pisFreezeNext: string[]
  /** SEGREDO: números que cada um espiou. */
  pisPeeked: Record<string, number[]>
  pisPowerLog: { playerId: string; power: Power; targetId: string | null }[]

  /** Marcado pelo mediador, ainda dá pra desfazer. */
  pisMarkedId: string | null
  pisContest: { playerId: string; text: string; votes: Record<string, boolean>; hostDecides: boolean } | null
  pisOutcome: PistasOutcome | null
  /** Aviso curto da carta anulada porque alguém saiu. */
  pisVoided: 'mediador' | 'contestacao' | null
  pisUsedCardIds: string[]
  /** Boneco de cada um no tabuleiro. Partida antiga pode não ter. */
  pisPawns?: Record<string, PawnId>
}

type Phase = 'cluePicking' | 'clueGuessing' | 'clueMarked' | 'clueContest' | 'clueBoard' | 'reveal'
export type PistasResult = { phaseChanged: Phase | null; correct?: boolean }
type Helpers = ModeRuntimeHelpers & { gameId: string }

const read = (snap: Record<string, unknown>) => snap as unknown as PistasSnap
const cardOf = (snap: PistasSnap) => {
  const card = pistasCards.find((c) => c.id === snap.pisCardId)
  if (!card) throw new Error('Carta não encontrada')
  return card
}
const activeIds = (snap: PistasSnap) => snap.pisOrder.filter((id) => !snap.pisDeparted.includes(id))
/** Quem joga esta carta: todos menos o mediador. */
const playingIds = (snap: PistasSnap) => activeIds(snap).filter((id) => id !== snap.pisMediatorId)
const minActive = (snap: PistasSnap) => (snap.pisJudge === 'mediador' ? 3 : 2)

/** De qual pista a pessoa está falando: um toque atrasado não vale na seguinte. */
const momentOf = (snap: PistasSnap) => `${snap.pisCardNumber}.${snap.pisSwapped ? 1 : 0}.${snap.pisOpened.length}`

async function go(ctx: Helpers, phase: Phase, patch: Partial<PistasSnap>, expiresInMs?: number): Promise<PistasResult> {
  await ctx.updateSnap({ ...patch, turnExpiresAt: expiresInMs ? Date.now() + expiresInMs : undefined })
  await ctx.updatePhase(phase)
  return { phaseChanged: phase }
}

async function assertHost(ctx: ModeActionContext) {
  const game = await ctx.db.game.findUnique({ where: { id: ctx.gameId }, select: { room: { select: { hostPlayerId: true } } } })
  if (!ctx.playerId || game?.room.hostPlayerId !== ctx.playerId) throw new Error(HOST_ONLY)
}

// ─── Carta nova ───────────────────────────────────────────────────────────────

function drawCard(usedInRoom: string[], memory: DrawMemory) {
  const drawn = drawContent({ pool: pistasCards, idOf: (c) => c.id, usedInRoom, memory })
  const card = drawn.items[0]
  return {
    pisCardId: card.id,
    pisClues: shuffled(card.clues.map((_, i) => i)).slice(0, CLUES_PER_CARD),
    pisUsedCardIds: drawn.usedInRoom,
  }
}

const freshTable = {
  pisOpened: [], pisLeft: {}, pisGuesses: [], pisPeeked: {},
  pisMarkedId: null, pisContest: null, pisOutcome: null,
} satisfies Partial<PistasSnap>

/** Próxima carta: roda o mediador e quem começa. */
async function nextCard(ctx: Helpers, snap: PistasSnap, voided: PistasSnap['pisVoided'] = null): Promise<PistasResult> {
  const active = activeIds(snap)
  const mediator = snap.pisJudge === 'mediador' ? nextInOrder(snap.pisOrder, snap.pisMediatorId, active) : null
  const starter = nextInOrder(snap.pisOrder, snap.pisStarterId, active.filter((id) => id !== mediator))
  if (!starter) return finish(ctx)
  const drawn = drawCard(snap.pisUsedCardIds, await ctx.drawMemory())
  await ctx.updateRoomConfig({ pisUsedCardIds: drawn.pisUsedCardIds })
  return go(ctx, 'cluePicking', {
    ...freshTable, ...drawn,
    pisCardNumber: snap.pisCardNumber + 1,
    pisMediatorId: mediator, pisStarterId: starter, pisPickerId: starter, pisOpenerId: starter,
    pisSwapped: false, pisUsedPower: [], pisDoubled: [], pisPowerLog: [], pisVoided: voided,
  })
}

async function finish(ctx: Helpers): Promise<PistasResult> {
  await ctx.finalizeReveal()
  return { phaseChanged: 'reveal' }
}

// ─── Fim da carta ─────────────────────────────────────────────────────────────

/** Mostra a resposta, soma os pontos e dá carta de poder pra quem não pontuou. */
async function endCard(ctx: Helpers, snap: PistasSnap, winnerId: string | null, contestLostBy: string | null = null): Promise<PistasResult> {
  const card = cardOf(snap)
  const opened = snap.pisOpened.length
  const mediatorId = snap.pisMediatorId
  const doubled = !!winnerId && snap.pisDoubled.includes(winnerId)
  const gained: Record<string, number> = {}
  if (winnerId) gained[winnerId] = guesserPoints(opened, doubled)
  if (mediatorId) gained[mediatorId] = mediatorPoints(winnerId ? opened : null)

  const scores = { ...snap.pisScores }
  for (const [id, points] of Object.entries(gained)) scores[id] = (scores[id] ?? 0) + points

  const hands = { ...snap.pisHands }
  if (snap.pisPowersOn) {
    for (const id of activeIds(snap)) {
      const hand = hands[id] ?? []
      if (!gained[id] && id !== contestLostBy && hand.length < MAX_HAND) hands[id] = [...hand, randomPower()]
    }
  }
  return go(ctx, 'clueBoard', {
    pisScores: scores, pisHands: hands, pisMarkedId: null, pisContest: null, pisLeft: {},
    pisOutcome: {
      cardNumber: snap.pisCardNumber, theme: card.theme, answer: card.answer, opened,
      winnerId, points: winnerId ? gained[winnerId] : 0, doubled,
      mediatorId, mediatorPoints: mediatorId ? gained[mediatorId] : 0,
      contestLostBy, before: snap.pisScores,
    },
  })
}

/** Ninguém acertou esta pista: a vez de escolher roda. */
async function closeClue(ctx: Helpers, snap: PistasSnap): Promise<PistasResult> {
  const spent = Object.fromEntries(Object.keys(snap.pisLeft).map((id) => [id, 0]))
  // Com o app, a última pista espera um toque antes da resposta: é a chance de
  // contestar ou de usar o Chute extra.
  if (snap.pisOpened.length >= CLUES_PER_CARD && snap.pisJudge === 'mediador') return endCard(ctx, snap, null)
  const next = nextInOrder(snap.pisOrder, snap.pisOpenerId, playingIds(snap))
  if (!next) return finish(ctx)
  return go(ctx, 'cluePicking', { pisPickerId: next, pisMarkedId: null, pisLeft: spent })
}

// ─── Jogadas ──────────────────────────────────────────────────────────────────

async function pick(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  if (ctx.phase !== 'cluePicking') throw new Error('Agora não é hora de escolher')
  if (ctx.playerId !== snap.pisPickerId) throw new Error('Não é a sua vez de escolher')
  const spot = Number(ctx.args.spot)
  if (!Number.isInteger(spot) || spot < 0 || spot >= CLUES_PER_CARD) throw new Error('Número inválido')
  if (snap.pisOpened.includes(spot)) throw new Error('Essa pista já abriu')

  const playing = playingIds(snap)
  const frozen = snap.pisFreezeNext.filter((id) => playing.includes(id))
  const canGuess = (snap.pisGuessRule === 'vez' ? [ctx.playerId] : playing).filter((id) => !frozen.includes(id))
  const opened: PistasSnap = {
    ...snap,
    pisOpened: [...snap.pisOpened, spot],
    pisOpenerId: ctx.playerId,
    pisLeft: Object.fromEntries(canGuess.map((id) => [id, 1])),
    pisGuesses: [], pisUsedPower: [], pisFrozen: frozen, pisFreezeNext: [], pisVoided: null,
  }
  const { pisOpened, pisOpenerId, pisLeft, pisFrozen } = opened
  const result = await go(ctx, 'clueGuessing', {
    pisOpened, pisOpenerId, pisLeft, pisFrozen, pisGuesses: [], pisUsedPower: [], pisFreezeNext: [], pisVoided: null,
  })
  // Só quem abriu podia chutar, e está congelado: a pista fica à mostra e segue.
  return canGuess.length === 0 ? closeClue(ctx, opened) : result
}

async function guess(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  if (ctx.phase !== 'clueGuessing') throw new Error('Essa pista já fechou')
  if (snap.pisJudge === 'mediador' && !snap.pisTyping) throw new Error('O chute é em voz alta')
  const mine = snap.pisGuesses.filter((g) => g.playerId === ctx.playerId).length
  // Com Chute extra a pessoa tem dois: o toque duplo não pode gastar os dois.
  if (Number(ctx.args.nth) !== mine) throw new Error('Esse chute já foi')
  const left = snap.pisLeft[ctx.playerId] ?? 0
  if (left < 1) {
    throw new Error(snap.pisFrozen.includes(ctx.playerId) ? 'Você está congelado nesta pista' : 'Você não chuta nesta pista')
  }
  const text = ctx.args.text === null ? null : String(ctx.args.text ?? '').trim().slice(0, 80)
  if (text === '') throw new Error('Escreva seu chute')

  const after: PistasSnap = {
    ...snap,
    pisGuesses: [...snap.pisGuesses, { playerId: ctx.playerId, text }],
    // Passar abre mão de todos os chutes desta pista.
    pisLeft: { ...snap.pisLeft, [ctx.playerId]: text === null ? 0 : left - 1 },
  }
  await ctx.updateSnap({ pisGuesses: after.pisGuesses, pisLeft: after.pisLeft })
  // Com mediador, quem diz se está certo é ele: o app só mostra o que chegou.
  if (snap.pisJudge === 'mediador') return { phaseChanged: null }
  if (text !== null && isRightAnswer(text, cardOf(snap), pistasCards)) {
    return { ...(await endCard(ctx, after, ctx.playerId)), correct: true }
  }
  const waiting = Object.values(after.pisLeft).some((n) => n > 0)
  return { ...(waiting ? { phaseChanged: null } : await closeClue(ctx, after)), correct: false }
}

/** O mediador toca em quem acertou, ou em "Ninguém acertou". */
async function mark(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  if (ctx.phase !== 'clueGuessing') throw new Error('Essa pista já fechou')
  if (!snap.pisMediatorId || ctx.playerId !== snap.pisMediatorId) throw new Error('Só o mediador marca')
  const targetId = ctx.args.targetId as string | null
  if (targetId === null) return closeClue(ctx, snap)
  if (!(targetId in snap.pisLeft)) throw new Error('Essa pessoa não chuta nesta pista')
  return go(ctx, 'clueMarked', { pisMarkedId: targetId }, UNDO_MS)
}

async function undo(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  if (ctx.phase !== 'clueMarked') throw new Error('Não dá mais pra desfazer')
  if (ctx.playerId !== snap.pisMediatorId) throw new Error('Só o mediador desfaz')
  return go(ctx, 'clueGuessing', { pisMarkedId: null })
}

/** Quem teve o chute recusado chama a galera. Mostra a resposta: a carta acaba aqui. */
async function contest(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  if (snap.pisJudge !== 'app') throw new Error('Quem decide é o mediador')
  if (ctx.phase !== 'clueGuessing' && ctx.phase !== 'cluePicking') throw new Error('Não dá mais pra contestar')
  const last = snap.pisGuesses.filter((g) => g.playerId === ctx.playerId && g.text !== null).at(-1)
  if (!last?.text) throw new Error('Você não chutou nesta pista')
  return go(ctx, 'clueContest', {
    pisContest: { playerId: ctx.playerId, text: last.text, votes: {}, hostDecides: false },
  }, CONTEST_MS)
}

async function closeContest(ctx: Helpers, snap: PistasSnap): Promise<PistasResult> {
  const open = snap.pisContest!
  const yes = Object.values(open.votes).filter(Boolean).length
  const no = Object.keys(open.votes).length - yes
  if (yes !== no) return settle(ctx, snap, yes > no)
  const game = await ctx.db.game.findUnique({ where: { id: ctx.gameId }, select: { room: { select: { hostPlayerId: true } } } })
  // Empate com o próprio host contestando não vale.
  if (game?.room.hostPlayerId === open.playerId) return settle(ctx, snap, false)
  return go(ctx, 'clueContest', { pisContest: { ...open, hostDecides: true } })
}

const settle = (ctx: Helpers, snap: PistasSnap, ok: boolean) =>
  endCard(ctx, snap, ok ? snap.pisContest!.playerId : null, ok ? null : snap.pisContest!.playerId)

async function vote(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  const open = snap.pisContest
  if (ctx.phase !== 'clueContest' || !open) throw new Error('A votação já fechou')
  const ok = ctx.args.ok === true
  if (open.hostDecides) {
    await assertHost(ctx)
    return settle(ctx, snap, ok && ctx.playerId !== open.playerId)
  }
  const voters = activeIds(snap).filter((id) => id !== open.playerId)
  if (!voters.includes(ctx.playerId)) throw new Error('Quem contestou não vota')
  const votes = { ...open.votes, [ctx.playerId]: ok }
  const patch = { pisContest: { ...open, votes } }
  await ctx.updateSnap(patch)
  return voters.every((id) => id in votes) ? closeContest(ctx, { ...snap, ...patch }) : { phaseChanged: null }
}

// ─── Cartas de poder ──────────────────────────────────────────────────────────

async function usePower(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  const me = ctx.playerId
  const power = ctx.args.power as Power
  const targetId = (ctx.args.targetId as string | null | undefined) ?? null
  const guessing = ctx.phase === 'clueGuessing'
  if (!guessing && ctx.phase !== 'cluePicking') throw new Error('Agora não dá pra usar carta')
  if (!playingIds(snap).includes(me)) throw new Error('Você está fora desta carta')
  const hand = snap.pisHands[me] ?? []
  const at = hand.indexOf(power)
  if (at < 0) throw new Error('Você não tem essa carta')
  if (snap.pisUsedPower.includes(me)) throw new Error('Só uma carta por pista')

  const spent: Partial<PistasSnap> = {
    pisHands: { ...snap.pisHands, [me]: hand.filter((_, i) => i !== at) },
    pisUsedPower: [...snap.pisUsedPower, me],
    pisPowerLog: [...snap.pisPowerLog, { playerId: me, power, targetId: power === 'congela' ? targetId : null }],
  }

  switch (power) {
    case 'trocar': {
      if (snap.pisSwapped) throw new Error('Essa carta já foi trocada')
      const drawn = drawCard(snap.pisUsedCardIds, await ctx.drawMemory())
      await ctx.updateRoomConfig({ pisUsedCardIds: drawn.pisUsedCardIds })
      return go(ctx, 'cluePicking', { ...freshTable, ...spent, ...drawn, pisSwapped: true })
    }
    case 'extra': {
      if (!(me in snap.pisLeft)) throw new Error('Você não chuta nesta pista')
      const patch = { ...spent, pisLeft: { ...snap.pisLeft, [me]: snap.pisLeft[me] + 1 } }
      if (guessing) { await ctx.updateSnap(patch); return { phaseChanged: null } }
      // A pista tinha fechado: abre de novo só pra essa pessoa.
      return go(ctx, 'clueGuessing', patch)
    }
    case 'secreta': {
      const seen = snap.pisPeeked[me] ?? []
      const closed = snap.pisClues.map((_, i) => i).filter((i) => !snap.pisOpened.includes(i) && !seen.includes(i))
      if (closed.length === 0) throw new Error('Não tem mais pista fechada')
      await ctx.updateSnap({ ...spent, pisPeeked: { ...snap.pisPeeked, [me]: [...seen, shuffled(closed)[0]] } })
      return { phaseChanged: null }
    }
    case 'congela': {
      if (!targetId || targetId === me || !playingIds(snap).includes(targetId)) throw new Error('Escolha quem vai congelar')
      if (snap.pisFreezeNext.includes(targetId)) throw new Error('Essa pessoa já vai ficar congelada')
      if (snap.pisFrozen.includes(targetId)) throw new Error('Ninguém congela duas pistas seguidas')
      await ctx.updateSnap({ ...spent, pisFreezeNext: [...snap.pisFreezeNext, targetId] })
      return { phaseChanged: null }
    }
    case 'dobro': {
      if (snap.pisDoubled.includes(me)) throw new Error('Seu dobro já está valendo')
      const guessed = snap.pisGuesses.some((g) => g.playerId === me)
      if (guessing && (snap.pisJudge === 'mediador' || guessed)) throw new Error('O Dobro é antes do chute')
      await ctx.updateSnap({ ...spent, pisDoubled: [...snap.pisDoubled, me] })
      return { phaseChanged: null }
    }
    default: throw new Error('Carta desconhecida')
  }
}

// ─── Host ─────────────────────────────────────────────────────────────────────

/** Segue sem quem sumiu. */
async function skip(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  await assertHost(ctx)
  if (ctx.phase === 'clueGuessing') return closeClue(ctx, snap)
  if (ctx.phase === 'cluePicking') {
    // Quem o host estava vendo: um toque duplo não pula duas pessoas.
    if (ctx.args.targetId !== snap.pisPickerId) throw new Error('A vez já passou')
    const next = nextInOrder(snap.pisOrder, snap.pisPickerId, playingIds(snap))
    return go(ctx, 'cluePicking', { pisPickerId: next ?? snap.pisPickerId })
  }
  throw new Error('Não tem ninguém pra pular agora')
}

/** As 10 pistas acabaram e ninguém vai contestar. */
async function giveUp(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  if (ctx.phase !== 'cluePicking' || snap.pisOpened.length < CLUES_PER_CARD) throw new Error('Ainda tem pista fechada')
  if (ctx.playerId !== snap.pisPickerId) await assertHost(ctx)
  return endCard(ctx, snap, null)
}

const hasWinner = (snap: PistasSnap) => activeIds(snap).some((id) => snap.pisScores[id] >= snap.pisGoal)

async function next(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  await assertHost(ctx)
  if (ctx.phase !== 'clueBoard') throw new Error('A próxima carta já saiu')
  return hasWinner(snap) ? finish(ctx) : nextCard(ctx, snap)
}

/** Troca o boneco a qualquer hora. É só enfeite, então não depende da pista atual. */
/** O boneco é o avatar da pessoa. Avatar repetido: o segundo ganha um que sobrou. */
export function dealPawns(players: SetupContext['players']): Record<string, PawnId> {
  const dealt: Record<string, PawnId> = {}
  const free = new Set(PAWN_IDS)
  for (const { id, face } of players) if (free.delete(face as PawnId)) dealt[id] = face as PawnId
  const spare = shuffled([...free])
  players.filter((p) => !dealt[p.id]).forEach((p, i) => { dealt[p.id] = spare.length ? spare[i % spare.length] : PAWN_IDS[i % PAWN_IDS.length] })
  return dealt
}

async function pawn(ctx: ModeActionContext, snap: PistasSnap): Promise<PistasResult> {
  const wanted = ctx.args.pawn as PawnId
  if (!PAWN_IDS.includes(wanted)) throw new Error('Boneco desconhecido')
  if (activeIds(snap).some((id) => id !== ctx.playerId && snap.pisPawns?.[id] === wanted)) throw new Error('Alguém já pegou esse boneco')
  await ctx.updateSnap({ pisPawns: { ...snap.pisPawns, [ctx.playerId]: wanted } })
  return { phaseChanged: null }
}

const MOVES = { pick, guess, mark, undo, contest, vote, power: usePower, skip, giveUp, next, pawn }
export type PistasMove = keyof typeof MOVES

async function playPistas(ctx: ModeActionContext): Promise<PistasResult> {
  const snap = read(ctx.snap)
  const move = MOVES[ctx.args.move as PistasMove]
  if (!move) throw new Error('Jogada desconhecida')
  if (!activeIds(snap).includes(ctx.playerId)) throw new Error('Você não está nesta partida')
  if (ctx.args.move !== 'pawn' && ctx.args.moment !== momentOf(snap)) throw new Error('A mesa já andou. Tenta de novo.')
  return move(ctx, snap)
}

/** Chamado pelo engine quando o prazo da fase vence (e só então ele limpa o relógio). */
async function skipPendingAnswers(ctx: ModeActionContext): Promise<PistasResult> {
  if (ctx.snap.turnExpiresAt !== undefined) return { phaseChanged: null }
  const snap = read(ctx.snap)
  if (ctx.phase === 'clueMarked' && snap.pisMarkedId) return endCard(ctx, snap, snap.pisMarkedId)
  if (ctx.phase === 'clueContest' && snap.pisContest && !snap.pisContest.hostDecides) return closeContest(ctx, snap)
  return { phaseChanged: null }
}

/** O que só esta pessoa pode ver. */
export interface PistasPrivate { answer: string | null; hand: Power[]; peeked: { spot: number; text: string }[] }

async function getMyPistas(ctx: ModeActionContext): Promise<PistasPrivate> {
  const snap = read(ctx.snap)
  const card = cardOf(snap)
  return {
    answer: ctx.playerId === snap.pisMediatorId ? card.answer : null,
    hand: snap.pisHands[ctx.playerId] ?? [],
    peeked: (snap.pisPeeked[ctx.playerId] ?? []).map((spot) => ({ spot, text: card.clues[snap.pisClues[spot]].text })),
  }
}

// ─── Alguém saiu ──────────────────────────────────────────────────────────────

async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  const before = read(ctx.snap)
  const gone = ctx.departedPlayerId
  if (!activeIds(before).includes(gone)) return
  const without = (ids: string[]) => ids.filter((id) => id !== gone)
  const left = { ...before.pisLeft }
  delete left[gone]
  const patch: Partial<PistasSnap> = {
    pisDeparted: [...before.pisDeparted, gone],
    pisLeft: left,
    pisFreezeNext: without(before.pisFreezeNext),
    pisDoubled: without(before.pisDoubled),
  }
  const snap: PistasSnap = { ...before, ...patch }
  await ctx.updateSnap(patch)

  if (activeIds(snap).length < minActive(snap)) { await finish(ctx); return }
  if (ctx.phase === 'clueBoard') return
  if (gone === snap.pisMediatorId) { await nextCard(ctx, snap, 'mediador'); return }

  if (ctx.phase === 'clueContest' && snap.pisContest) {
    // A resposta já apareceu: não dá pra seguir com a mesma carta.
    if (snap.pisContest.playerId === gone) { await nextCard(ctx, snap, 'contestacao'); return }
    if (snap.pisContest.hostDecides) return
    const votes = { ...snap.pisContest.votes }
    delete votes[gone]
    const contestPatch = { pisContest: { ...snap.pisContest, votes } }
    await ctx.updateSnap(contestPatch)
    const voters = activeIds(snap).filter((id) => id !== snap.pisContest!.playerId)
    if (voters.every((id) => id in votes)) await closeContest(ctx, { ...snap, ...contestPatch })
    return
  }
  if (ctx.phase === 'cluePicking') {
    if (gone !== snap.pisPickerId) return
    const picker = nextInOrder(snap.pisOrder, gone, playingIds(snap))
    if (picker) await ctx.updateSnap({ pisPickerId: picker })
    return
  }
  if (ctx.phase === 'clueMarked' && snap.pisMarkedId !== gone) return
  // Chute aberto (ou quem foi marcado saiu): segue com quem ainda pode chutar.
  const waiting = snap.pisJudge === 'mediador' ? Object.keys(left).length > 0 : Object.values(left).some((n) => n > 0)
  if (!waiting) await closeClue(ctx, snap)
  else if (ctx.phase === 'clueMarked') await go(ctx, 'clueGuessing', { pisMarkedId: null })
}

// ─── Estado público ───────────────────────────────────────────────────────────

function publicState({ snap: raw, phase }: ModePublicStateContext) {
  const snap = read(raw)
  const card = cardOf(snap)
  const answerOut = phase === 'clueContest' || phase === 'clueBoard' || phase === 'reveal'
  return {
    pistas: {
      guessRule: snap.pisGuessRule,
      judge: snap.pisJudge,
      powersOn: snap.pisPowersOn,
      typing: snap.pisTyping,
      goal: snap.pisGoal,
      moment: momentOf(snap),
      cardNumber: snap.pisCardNumber,
      theme: card.theme,
      clues: snap.pisOpened.map((spot) => ({ spot, text: card.clues[snap.pisClues[spot]].text })),
      answer: answerOut ? card.answer : null,
      activePlayerIds: activeIds(snap),
      mediatorId: snap.pisMediatorId,
      pickerId: snap.pisPickerId,
      guessesLeft: snap.pisLeft,
      guesses: snap.pisGuesses,
      frozenIds: snap.pisFrozen,
      freezeNextIds: snap.pisFreezeNext,
      doubledIds: snap.pisDoubled,
      usedPowerIds: snap.pisUsedPower,
      swapped: snap.pisSwapped,
      powerLog: snap.pisPowerLog,
      handCounts: Object.fromEntries(Object.entries(snap.pisHands).map(([id, hand]) => [id, hand.length])),
      markedId: snap.pisMarkedId,
      contest: snap.pisContest,
      outcome: snap.pisOutcome,
      voided: snap.pisVoided,
      scores: snap.pisScores,
      pawns: snap.pisPawns ?? {},
      hasWinner: phase === 'clueBoard' && hasWinner(snap),
    },
  }
}
export type PistasState = ReturnType<typeof publicState>['pistas']

export const pistasMode: GameMode = {
  id: 'pistas',
  name: 'Pistas',
  description: 'Uma carta esconde uma resposta. Abra pistas e adivinhe com o mínimo possível.',
  minPlayers: 3,
  maxPlayers: 20,
  defaultImpostors: 0,
  configSchema: [],
  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'system',
  phases: ['setup', 'cluePicking', 'clueGuessing', 'clueMarked', 'clueContest', 'clueBoard', 'reveal'],

  // A carta só conta como vista quando a primeira pista abre.
  shownContent({ snap }) {
    const s = read(snap)
    return s.pisOpened.length > 0 ? [{ id: s.pisCardId }] : []
  },

  setup(ctx: SetupContext): SetupResult {
    const { pistasGuess, pistasJudge, pistasPowers, pistasGoal } = ctx.config
    const judge: JudgeRule = pistasJudge === 'mediador' || pistasJudge === 'app' ? pistasJudge : defaultJudge(ctx.sessionMode)
    const order = ctx.players.map((p) => p.id)
    const mediator = judge === 'mediador' ? order[0] : null
    const starter = mediator ? order[1] : order[0]
    const powers = pistasPowers !== false
    const drawn = drawCard((ctx.roomConfig.pisUsedCardIds as string[] | undefined) ?? [], ctx.memory)

    const pawns = dealPawns(ctx.players)

    const snap: PistasSnap = {
      pisGuessRule: pistasGuess === 'livre' ? 'livre' : 'vez',
      pisJudge: judge,
      pisPowersOn: powers,
      pisGoal: PISTAS_GOALS.includes(pistasGoal as number) ? (pistasGoal as number) : 50,
      pisTyping: judge === 'app' || ctx.sessionMode === 'online',
      pisOrder: order,
      pisDeparted: [],
      pisScores: Object.fromEntries(order.map((id) => [id, 0])),
      pisHands: Object.fromEntries(order.map((id) => [id, powers ? Array.from({ length: START_HAND }, () => randomPower()) : []])),
      ...freshTable, ...drawn,
      pisCardNumber: 1,
      pisMediatorId: mediator,
      pisStarterId: starter,
      pisPickerId: starter,
      pisOpenerId: starter,
      pisSwapped: false,
      pisUsedPower: [],
      pisDoubled: [],
      pisFrozen: [],
      pisFreezeNext: [],
      pisPowerLog: [],
      pisVoided: null,
      pisPawns: pawns,
    }
    return {
      assignments: ctx.players.map((p) => ({ playerId: p.id, role: 'player', isDealer: false, secret: {} })),
      meta: snap as unknown as Record<string, unknown>,
      roomConfigPatch: { pisUsedCardIds: drawn.pisUsedCardIds },
      firstPhase: 'cluePicking',
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const snap = read(ctx.config)
    const active = activeIds(snap)
    const best = Math.max(0, ...active.map((id) => snap.pisScores[id]))
    if (best === 0) return { winner: 'none', impostorIds: [], eliminatedId: null, reason: 'Ninguém saiu do lugar' }
    const winners = active.filter((id) => snap.pisScores[id] === best)
    return {
      winner: 'players', impostorIds: [], eliminatedId: null, winnerPlayerIds: winners,
      reason: best >= snap.pisGoal
        ? winners.length > 1 ? 'Chegaram juntos no fim' : 'Chegou primeiro no fim'
        : 'Estava mais à frente',
    }
  },

  actions: { playPistas, getMyPistas, skipPendingAnswers },
  onPlayerLeft,
  publicState,
}
