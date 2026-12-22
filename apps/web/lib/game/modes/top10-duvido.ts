import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext, ModeRuntimeHelpers,
} from '../types'
import { getTop10ListById, drawTop10List, top10Categories, type Top10List } from '../content/library/top10'
import { fuzzyMatch, type MatchTarget } from '../content/library/fuzzy-match'

// Answer é uma tabela dedicada a este modo (nenhum outro modo a usa), então
// acessá-la direto aqui não reintroduz o acoplamento que o ADR-004 resolve —
// só concentra em Prisma o que é genérico entre modos (Game, Assignment, ver
// ModeRuntimeHelpers no engine).

function nextLivingTurnPlayer(
  turnOrder: string[],
  currentId: string,
  lives: Record<string, number>,
): string | null {
  const n = turnOrder.length
  if (n === 0) return null
  const startIdx = turnOrder.indexOf(currentId)
  for (let i = 1; i <= n; i++) {
    const candidate = turnOrder[(startIdx + i) % n]
    if ((lives[candidate] ?? 0) > 0) return candidate
  }
  return null
}

/** Prazo opcional pro turno de resposta (host escolhe no lobby, campo
 * genérico `answerTimeSec` do engine — 0/indefinido = sem limite). Recalcula
 * um novo prazo a partir de agora; usado sempre que o turno muda de mão. */
function nextTurnExpiresAt(snap: Record<string, unknown>): number | undefined {
  const answerTimeSec = snap.answerTimeSec as number | undefined
  return typeof answerTimeSec === 'number' && answerTimeSec > 0
    ? Date.now() + answerTimeSec * 1000
    : undefined
}

/** Respostas da lista atual. Uma partida pode passar por várias listas, e o
 *  mesmo item ("Brasil") pode existir em mais de uma. */
function currentListAnswers(ctx: { gameId: string; snap: Record<string, unknown> }) {
  return { gameId: ctx.gameId, order: { gte: (ctx.snap.top10ListStart as number | undefined) ?? 0 } }
}

/** "Até acabar as vidas": os 10 itens saíram e ainda há gente viva. Sorteia
 *  outra lista, mantém as vidas e a vez. */
async function nextListPatch(ctx: ModeActionContext, nextOrder: number) {
  const used = (ctx.snap.top10UsedIds as string[] | undefined) ?? []
  const list = drawTop10List(
    (ctx.snap.top10Category as string | undefined) || undefined,
    ctx.snap.top10Excluded as string[] | undefined,
    used,
  )
  const usedIds = [...used.filter((id) => id !== list.id), list.id]

  // Pra próxima partida da sala não repetir. Direto em SQL porque só toca nesta
  // chave: ler e regravar o config inteiro apagaria o que mudou no meio.
  const game = await ctx.db.game.findUniqueOrThrow({ where: { id: ctx.gameId }, select: { roomId: true } })
  await ctx.db.$executeRaw`
    UPDATE "Room"
    SET config = jsonb_set(COALESCE(config, '{}'::jsonb), '{t10UsedListIds}', ${JSON.stringify(usedIds)}::jsonb)
    WHERE id = ${game.roomId}`

  return {
    top10Title: list.title,
    top10ValueLabel: list.valueLabel ?? null,
    top10Targets: toTargets(list),
    top10UsedIds: usedIds,
    top10ListStart: nextOrder,
    top10FinishedTitles: [...((ctx.snap.top10FinishedTitles as string[] | undefined) ?? []), ctx.snap.top10Title as string],
  }
}

function toTargets(list: Top10List): MatchTarget[] {
  return list.items.map((item) => ({
    id: item.name,
    names: [item.name, ...(item.aliases ?? [])],
    value: item.value,
  }))
}

/** Fecha a partida: monta o log/targets da revelação a partir das respostas
 * já gravadas e delega o resto (resolveOutcome + gravar phase/result) pro
 * helper genérico do engine. */
async function finalizeTop10Reveal(ctx: { gameId: string } & ModeRuntimeHelpers) {
  const answers = await ctx.db.answer.findMany({
    where: currentListAnswers(ctx),
    orderBy: { order: 'asc' },
    include: { player: { select: { nick: true } } },
  })

  // Precisa do snap MAIS RECENTE (pós updateSnap desta mesma ação) pra saber
  // o título/targets da lista — ctx.snap é só o snapshot do início da
  // chamada, mas esses campos não mudam durante a partida, então tanto faz
  // aqui (diferente de livesByPlayer, que o finalizeReveal do engine já
  // re-busca fresco sozinho antes de rodar resolveOutcome).
  const rawTargets = (ctx.snap.top10Targets as { id: string; names: string[]; value?: string }[]) ?? []
  const top10Reveal = {
    title: ctx.snap.top10Title as string,
    finishedTitles: (ctx.snap.top10FinishedTitles as string[] | undefined) ?? [],
    valueLabel: (ctx.snap.top10ValueLabel as string | null) ?? null,
    targets: rawTargets.map((t, i) => ({ rank: i + 1, id: t.id, names: t.names, value: t.value ?? null })),
    log: answers.map((a) => ({
      playerId: a.playerId,
      nick: a.player.nick,
      text: a.text,
      matchedItem: a.matchedItem,
      valid: a.valid,
      challengedBy: a.challengedBy,
      order: a.order,
    })),
  }

  return ctx.finalizeReveal({
    answers: answers.map((a) => ({
      playerId: a.playerId,
      text: a.text,
      matchedItem: a.matchedItem,
      valid: a.valid,
      challengedBy: a.challengedBy,
      order: a.order,
    })),
    extra: { top10Reveal },
  })
}

/**
 * Sem prazo: ao responder, o turno já passa pro próximo vivo na hora. A
 * resposta anterior (se ninguém duvidou dela ainda) fica só "sobrescrita" —
 * segue sem revelar nada, exatamente como se o tempo tivesse "acabado" sozinho.
 * Duvidar continua disponível a qualquer momento até a próxima resposta ser dada.
 */
async function submitAnswer(ctx: ModeActionContext): Promise<{ ok: true; phaseChanged: 'reveal' | null }> {
  if (ctx.phase !== 'answering') throw new Error('Não é fase de respostas')
  const text = String(ctx.args.text ?? '')
  if (ctx.snap.currentTurnPlayerId !== ctx.playerId) throw new Error('Não é a sua vez')

  const targets = (ctx.snap.top10Targets as MatchTarget[]) ?? []
  const matchedItem = fuzzyMatch(text, targets)
  let valid = matchedItem !== null

  if (valid) {
    // Bloqueia repetir literalmente o que já foi dito — isso é visível a todo
    // mundo no log de respostas, não é segredo nenhum, então é justo invalidar
    // (ninguém precisa de conhecimento oculto pra perceber que é repetido).
    const priorAnswers = await ctx.db.answer.findMany({ where: currentListAnswers(ctx), select: { text: true } })
    const priorTexts: MatchTarget[] = priorAnswers.map((a, i) => ({ id: String(i), names: [a.text] }))
    if (fuzzyMatch(text, priorTexts) !== null) valid = false
  }

  if (valid) {
    // A lista só tem 1 unidade de cada item — se outra resposta válida já
    // reivindicou esse mesmo item antes (mesmo com grafia diferente, ex.:
    // "Aurora" vs "Bela Adormecida"), essa aqui é repetida e inválida, igual
    // repetir o texto literal. Não importa se a reivindicação anterior já foi
    // duvidada ou não — não vaza nada (valid/matchedItem continuam ocultos até
    // alguém duvidar desta resposta específica).
    const alreadyClaimed = await ctx.db.answer.findFirst({
      where: { ...currentListAnswers(ctx), matchedItem, valid: true },
    })
    if (alreadyClaimed) valid = false
  }

  // Maior ordem + 1, não a contagem: sair da sala apaga respostas, e contar
  // devolveria uma posição já usada.
  const last = await ctx.db.answer.aggregate({ where: { gameId: ctx.gameId }, _max: { order: true } })
  const order = (last._max.order ?? -1) + 1
  const answer = await ctx.db.answer.create({
    data: { gameId: ctx.gameId, playerId: ctx.playerId, text: text.trim(), matchedItem, valid, order },
  })

  const lives = (ctx.snap.livesByPlayer as Record<string, number>) ?? {}
  const turnOrder = (ctx.snap.answerTurnOrder as string[]) ?? []
  const nextTurn = nextLivingTurnPlayer(turnOrder, ctx.playerId, lives)

  // Saiu o último dos 10. Só respostas certas contam aqui, e nenhuma delas pode
  // ser derrubada por um "duvido": dá pra fechar a lista na hora.
  if (valid) {
    const found = await ctx.db.answer.count({ where: { ...currentListAnswers(ctx), valid: true } })
    if (found >= targets.length) {
      if (ctx.snap.top10EndRule === 'list') {
        await ctx.updateSnap({ pendingAnswer: null })
        await finalizeTop10Reveal(ctx)
        return { ok: true, phaseChanged: 'reveal' }
      }
      await ctx.updateSnap({
        ...(await nextListPatch(ctx, order + 1)),
        pendingAnswer: null,
        currentTurnPlayerId: nextTurn,
        turnExpiresAt: nextTurnExpiresAt(ctx.snap),
      })
      return { ok: true, phaseChanged: null }
    }
  }

  // "pending": nenhum campo de verdade (valid/matchedItem) sai daqui — só é
  // revelado se alguém duvidar (ver getPublicGameState).
  await ctx.updateSnap({
    pendingAnswer: { answerId: answer.id, playerId: ctx.playerId, text: text.trim() },
    currentTurnPlayerId: nextTurn,
    turnExpiresAt: nextTurnExpiresAt(ctx.snap),
  })

  return { ok: true, phaseChanged: null }
}

async function submitChallenge(ctx: ModeActionContext): Promise<{ phaseChanged: 'reveal' | null }> {
  if (ctx.phase !== 'answering') throw new Error('Não é fase de respostas')
  const challengerId = ctx.playerId

  const pending = ctx.snap.pendingAnswer as { answerId: string; playerId: string; text: string } | undefined
  if (!pending) throw new Error('Não há resposta pendente')
  if (pending.playerId === challengerId) throw new Error('Você não pode duvidar da sua própria resposta')

  const lives = { ...((ctx.snap.livesByPlayer as Record<string, number>) ?? {}) }
  if ((lives[challengerId] ?? 0) <= 0) throw new Error('Jogador eliminado não pode duvidar')

  const answer = await ctx.db.answer.update({
    where: { id: pending.answerId },
    data: { challengedBy: challengerId },
  })

  const loserId = answer.valid ? challengerId : pending.playerId
  lives[loserId] = Math.max(0, (lives[loserId] ?? 0) - 1)

  const turnOrder = (ctx.snap.answerTurnOrder as string[]) ?? []
  const livingCount = turnOrder.filter((id) => (lives[id] ?? 0) > 0).length

  if (livingCount <= 1) {
    await ctx.updateSnap({ livesByPlayer: lives, pendingAnswer: null })
    await finalizeTop10Reveal(ctx)
    return { phaseChanged: 'reveal' }
  }

  // Se quem duvidou era justamente quem estava na vez de responder, duvidar
  // conta como a jogada dele — passa a vez pro próximo, em vez de deixar a vez
  // "esperando" ele responder depois de já ter duvidado. Se for outra pessoa
  // duvidando (fora de turno), não mexe em nada — o turno segue de quem já era.
  let currentTurn = ctx.snap.currentTurnPlayerId as string | null
  let turnExpiresAt = ctx.snap.turnExpiresAt as number | undefined
  if (currentTurn === challengerId) {
    currentTurn = nextLivingTurnPlayer(turnOrder, challengerId, lives)
    turnExpiresAt = nextTurnExpiresAt(ctx.snap)
  }

  await ctx.updateSnap({ livesByPlayer: lives, pendingAnswer: null, currentTurnPlayerId: currentTurn, turnExpiresAt })
  return { phaseChanged: null }
}

/**
 * Tempo esgotado: quem estava na vez perde 1 vida, igual perder um "duvido".
 * Despachada pelo engine via `resolveExpiredTimers` quando `turnExpiresAt`
 * vence, ou pelo host ao pular quem travou.
 */
async function skipPendingAnswers(ctx: ModeActionContext): Promise<{ phaseChanged: 'reveal' | null }> {
  if (ctx.phase !== 'answering') throw new Error('Não é fase de respostas')
  const current = ctx.snap.currentTurnPlayerId as string | null
  if (!current) throw new Error('Nenhum turno em aberto')

  const lives = { ...((ctx.snap.livesByPlayer as Record<string, number>) ?? {}) }
  lives[current] = Math.max(0, (lives[current] ?? 0) - 1)

  const turnOrder = (ctx.snap.answerTurnOrder as string[]) ?? []
  if (turnOrder.filter((id) => (lives[id] ?? 0) > 0).length <= 1) {
    await ctx.updateSnap({ livesByPlayer: lives, pendingAnswer: null })
    await finalizeTop10Reveal(ctx)
    return { phaseChanged: 'reveal' }
  }

  await ctx.updateSnap({
    livesByPlayer: lives,
    currentTurnPlayerId: nextLivingTurnPlayer(turnOrder, current, lives),
    turnExpiresAt: nextTurnExpiresAt(ctx.snap),
  })
  return { phaseChanged: null }
}

// top10-duvido: turno de respostas — trata quem saiu como eliminado (0 vidas)
async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  if (ctx.phase !== 'answering') return

  const lives = { ...((ctx.snap.livesByPlayer as Record<string, number> | undefined) ?? {}) }
  if (!(ctx.departedPlayerId in lives)) return
  lives[ctx.departedPlayerId] = 0

  const turnOrder = (ctx.snap.answerTurnOrder as string[] | undefined) ?? []
  const livingCount = turnOrder.filter((id) => (lives[id] ?? 0) > 0).length

  let currentTurn = (ctx.snap.currentTurnPlayerId as string | null | undefined) ?? null
  let turnExpiresAt = ctx.snap.turnExpiresAt as number | undefined
  if (currentTurn === ctx.departedPlayerId) {
    currentTurn = nextLivingTurnPlayer(turnOrder, ctx.departedPlayerId, lives)
    turnExpiresAt = nextTurnExpiresAt(ctx.snap)
  }
  // A resposta de quem saiu é apagada junto: não sobra o que duvidar.
  const pending = ctx.snap.pendingAnswer as { playerId: string } | null | undefined
  const pendingAnswer = pending?.playerId === ctx.departedPlayerId ? null : (pending ?? null)

  if (livingCount <= 1) {
    await ctx.updateSnap({ livesByPlayer: lives, pendingAnswer: null })
    await finalizeTop10Reveal(ctx)
    return
  }

  await ctx.updateSnap({ livesByPlayer: lives, currentTurnPlayerId: currentTurn, turnExpiresAt, pendingAnswer })
}

export const top10DuvidoMode: GameMode = {
  id: 'top10-duvido',
  name: 'Top 10 & Duvido',
  description: 'Uma lista secreta de 10 itens. Diga um item, duvide de quem mentir.',
  minPlayers: 3,
  maxPlayers: 12,
  defaultImpostors: 0,

  configSchema: [
    {
      key: 'contentSource',
      label: 'Fonte de conteúdo',
      type: 'select',
      options: [
        { value: 'library', label: 'Biblioteca automática' },
        { value: 'hostCustom', label: 'Host escolhe a lista' },
      ],
      defaultValue: 'library',
      required: true,
    },
    {
      key: 'category',
      label: 'Categoria',
      type: 'select',
      options: [
        { value: '', label: 'Aleatória' },
        ...top10Categories.map((c) => ({ value: c, label: c })),
      ],
      defaultValue: '',
    },
    {
      key: 'customItems',
      label: 'Os 10 itens da lista (um por linha)',
      type: 'text',
      required: false,
    },
    {
      key: 'livesPerPlayer',
      label: 'Vidas por jogador',
      type: 'number',
      defaultValue: 1,
      required: true,
    },
    {
      key: 'top10EndRule',
      label: 'Quando acaba',
      type: 'select',
      options: [
        { value: 'lives', label: 'Até acabar as vidas' },
        { value: 'list', label: 'Fim da lista' },
      ],
      defaultValue: 'lives',
    },
  ],

  supportedWinRules: [],
  contentSources: ['library', 'hostCustom'],
  dealerMode: 'system',
  phases: ['setup', 'answering', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    let title: string
    let targets: MatchTarget[]
    let valueLabel: string | undefined
    let roomConfigPatch: Record<string, unknown> | undefined
    let contentUsageIds: string[] | undefined
    let usedIds = (ctx.roomConfig.t10UsedListIds as string[] | undefined) ?? []
    let listCategory: string | undefined

    if (ctx.contentSource === 'hostCustom') {
      const raw = String(ctx.config.customItems ?? '')
      const items = raw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
      if (items.length !== 10) throw new Error('Informe exatamente 10 itens, um por linha')
      title = 'lista do host'
      targets = items.map((name) => ({ id: name, names: [name] }))
    } else {
      const listId = (ctx.config.listId as string) || undefined
      const category = (ctx.config.category as string) || undefined
      const excludedCategories = (ctx.config.excludedCategories as string[]) || undefined

      let list
      if (listId) {
        // Host escolheu a lista explicitamente — respeita a escolha, sem
        // anti-repetição por cima.
        list = getTop10ListById(listId)
      } else {
        // Não repete a mesma lista enquanto a sala estiver jogando este modo
        // (mesmo padrão de quem-sabe-mais/word-hint/hidden-name).
        const previouslyUsed = (ctx.roomConfig.t10UsedListIds as string[] | undefined) ?? []
        list = drawTop10List(category, excludedCategories, previouslyUsed, ctx.contentUsage)
        // Se a exclusão zerou a categoria filtrada, drawTop10List já caiu de
        // volta pro pool cheio sozinho — reflete isso ao gravar o patch: só
        // mantém a exclusão anterior se a lista sorteada não estava nela
        // (senão o ciclo reinicia, igual ao wraparound dos outros modos).
        const excludeIds = previouslyUsed.includes(list.id) ? [] : previouslyUsed
        roomConfigPatch = { t10UsedListIds: [...excludeIds, list.id] }
        contentUsageIds = [list.id]
      }
      if (!list) throw new Error('Lista não encontrada')

      title = list.title
      valueLabel = list.valueLabel
      targets = toTargets(list)
      usedIds = [...((ctx.roomConfig.t10UsedListIds as string[] | undefined) ?? []).filter((id) => id !== list.id), list.id]
      listCategory = category ?? (listId ? list.category : undefined)
    }

    // hostCustom: o host escolheu a lista, então ele vira dealer e não joga
    // (mesmo padrão de word-hint/hidden-name — quem conhece o segredo não pode competir).
    const isHostCustom = ctx.contentSource === 'hostCustom'

    const assignments: RoleAssignment[] = ctx.players.map((p) => ({
      playerId: p.id,
      role: 'civilian',
      isDealer: isHostCustom && p.isHost,
      secret: {},
    }))

    const eligiblePlayerIds = assignments.filter((a) => !a.isDealer).map((a) => a.playerId)
    const answerTurnOrder = [...eligiblePlayerIds].sort(() => Math.random() - 0.5)

    const livesPerPlayer = Math.max(1, Number(ctx.config.livesPerPlayer ?? 1))
    const livesByPlayer: Record<string, number> = {}
    for (const id of eligiblePlayerIds) livesByPlayer[id] = livesPerPlayer

    return {
      assignments,
      meta: {
        top10Title: title,
        top10ValueLabel: valueLabel ?? null,
        top10Targets: targets,
        top10EndRule: ctx.config.top10EndRule === 'list' ? 'list' : 'lives',
        // Pra sortear a próxima lista sem repetir (regra "até acabar as vidas").
        top10UsedIds: usedIds,
        top10Category: listCategory ?? null,
        top10Excluded: (ctx.config.excludedCategories as string[] | undefined) ?? [],
        answerTurnOrder,
        currentTurnPlayerId: answerTurnOrder[0] ?? null,
        livesByPlayer,
        pendingAnswer: null,
      },
      ...(roomConfigPatch ? { roomConfigPatch } : {}),
      ...(contentUsageIds ? { contentUsageIds } : {}),
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const lives = (ctx.config.livesByPlayer ?? {}) as Record<string, number>
    const alive = ctx.assignments.filter((a) => !a.isDealer && (lives[a.playerId] ?? 0) > 0)
    const most = Math.max(0, ...alive.map((a) => lives[a.playerId]))
    // Mais de um vivo só acontece na regra "fim da lista": ganha quem tem mais
    // vidas, e quem empatou divide.
    const winnerPlayerIds = alive.filter((a) => lives[a.playerId] === most).map((a) => a.playerId)
    const livesText = most === 1 ? '1 vida' : `${most} vidas`

    return {
      winner: winnerPlayerIds.length > 0 ? 'players' : 'draw',
      impostorIds: [],
      eliminatedId: null,
      reason:
        winnerPlayerIds.length === 0 ? 'Todos eliminados — empate'
        : alive.length === 1 ? 'Último jogador de pé venceu'
        : winnerPlayerIds.length === 1 ? `A lista acabou, e ninguém tinha mais vidas (${livesText})`
        : `A lista acabou com ${livesText} pra cada`,
      winnerPlayerIds,
    }
  },

  actions: { submitAnswer, submitChallenge, skipPendingAnswers },
  onPlayerLeft,
}
