import type {
  GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext,
  ModeActionContext, ModePlayerLeftContext,
} from '../types'
import { drawQuestions, type WhoKnowsIntensity } from '../content/library/who-knows-you'
import { fuzzyMatch } from '../content/library/fuzzy-match'
import { prisma } from '@/lib/db/prisma'

// Player.nick não faz parte dos helpers genéricos do engine (mesmo motivo do
// who-am-i: ModeRuntimeHelpers só cobre o shape RoleAssignment, sem join com
// Player) — a leitura de nick pro log de respostas usa prisma direto aqui.

function rotateArray<T>(arr: T[], startIndex: number): T[] {
  const n = arr.length
  if (n === 0) return arr
  const s = ((startIndex % n) + n) % n
  return [...arr.slice(s), ...arr.slice(0, s)]
}

function computeMatchCount(type: string, values: string[]): number {
  if (values.length === 0) return 0
  if (type === 'player') {
    const counts = new Map<string, number>()
    for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
    return Math.max(...counts.values())
  }
  // free / freeAboutMember: agrupa por fuzzy match par-a-par (union-find)
  const n = values.length
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])))
  const union = (a: number, b: number) => {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent[ra] = rb
  }
  for (let i = 0; i < n; i++) {
    for (let k = i + 1; k < n; k++) {
      const matched = fuzzyMatch(values[i], [{ id: 'x', names: [values[k]] }])
      if (matched) union(i, k)
    }
  }
  const groupSizes = new Map<number, number>()
  for (let i = 0; i < n; i++) {
    const r = find(i)
    groupSizes.set(r, (groupSizes.get(r) ?? 0) + 1)
  }
  return Math.max(...groupSizes.values())
}

function pointsFor(scoringMode: string, matchCount: number, teamSize: number): number {
  if (scoringMode === 'melhores-amigos') return matchCount === teamSize ? 10 : 0
  if (matchCount === teamSize) return 10
  if (matchCount >= 2) return 5
  return 0
}

/**
 * Fecha a rodada corrente: calcula match/pontos por time, mas mantém oculto
 * até a revelação (host revela time a time). Jogadores em `departed` são
 * excluídos do cálculo — sua ausência não trava a rodada nem conta contra
 * o time (o time é avaliado só pelos membros que ainda estão na sala).
 */
async function closeWhoKnowsRound(
  snap: Record<string, unknown>,
  teamMembers: Record<string, string[]>,
  question: { id: string; type: string; text: string; targetByTeam?: Record<string, string> },
  pending: Record<string, string>,
  departed: Set<string>,
) {
  // Precisa do nick de TODO jogador da sala (não só os ativos): pra
  // perguntas tipo "colega", o valor respondido é um playerId, e ele
  // precisa virar nick pra exibição — inclusive se por acaso for o de
  // alguém que já saiu.
  const allPlayerIds = Object.values(teamMembers).flat()
  const playerRows = await prisma.player.findMany({
    where: { id: { in: allPlayerIds } },
    select: { id: true, nick: true },
  })
  const nickById = new Map(playerRows.map((p) => [p.id, p.nick]))
  const scoringMode = (snap.scoringMode as string) ?? 'mamao'

  const teamResults = Object.entries(teamMembers).map(([tId, members]) => {
    const activeMembers = members.filter((id) => !departed.has(id))
    const values = activeMembers.map((id) => pending[id]).filter((v): v is string => v !== undefined)
    const matchCount = computeMatchCount(question.type, values)
    const pointsAwarded = activeMembers.length > 0 ? pointsFor(scoringMode, matchCount, activeMembers.length) : 0
    // "Colega": o valor bruto é um playerId — pro log de revelação vira nick,
    // não o id cru.
    const displayValue = (id: string) => {
      const raw = pending[id] ?? ''
      return question.type === 'player' ? (nickById.get(raw) ?? raw) : raw
    }
    // freeAboutMember: cada time tem um alvo diferente, então o {target} do
    // texto da pergunta só pode ser resolvido por time, não uma vez só pra
    // todo mundo.
    const targetId = question.targetByTeam?.[tId]
    const questionText = targetId
      ? question.text.replace('{target}', nickById.get(targetId) ?? '')
      : question.text
    return {
      teamId: tId,
      questionText,
      playerAnswers: activeMembers.map((id) => ({ playerId: id, nick: nickById.get(id) ?? '', value: displayValue(id) })),
      matchCount,
      pointsAwarded,
    }
  })

  const teamIds = Object.keys(teamMembers)
  const revealStartIndex = (snap.revealStartIndex as number) ?? 0
  const revealOrder = rotateArray(teamIds, revealStartIndex)

  return {
    ...snap,
    pendingRoundAnswers: {},
    departedPlayerIds: [...departed],
    currentRoundResult: { questionId: question.id, type: question.type, text: question.text, teamResults },
    revealOrder,
    revealStep: 0,
  }
}

async function submitTeamAnswer(ctx: ModeActionContext): Promise<{ phaseChanged: 'roundReveal' | null }> {
  if (ctx.phase !== 'teamAnswering') throw new Error('Não é fase de respostas')
  const { gameId, playerId, snap } = ctx
  const value = String(ctx.args.value ?? '')

  const teamMembers = (snap.teamMembers as Record<string, string[]>) ?? {}
  const roundQuestions = (snap.roundQuestions as { id: string; type: string; text: string; targetByTeam?: Record<string, string> }[]) ?? []
  const currentRoundIndex = (snap.currentRoundIndex as number) ?? 0
  const question = roundQuestions[currentRoundIndex]
  if (!question) throw new Error('Rodada inválida')

  const assignment = await ctx.findAssignment(playerId)
  if (!assignment) throw new Error('Jogador não participa deste jogo')
  const teamId = assignment.secret.teamId as string
  const myTeam = teamMembers[teamId] ?? []

  const pending = { ...((snap.pendingRoundAnswers as Record<string, string>) ?? {}) }
  if (pending[playerId] !== undefined) throw new Error('Você já respondeu esta rodada')

  let cleanValue: string
  if (question.type === 'player') {
    // Votar em si mesmo é permitido de propósito — "quem é o mais X do
    // time" pode legitimamente ser a própria pessoa, e forçar escolher
    // outro colega distorcia a resposta.
    if (!myTeam.includes(value)) throw new Error('Escolha alguém do seu time')
    cleanValue = value
  } else {
    cleanValue = value.trim()
    if (!cleanValue) throw new Error('A resposta não pode ser vazia')
  }

  pending[playerId] = cleanValue

  const departed = new Set((snap.departedPlayerIds as string[] | undefined) ?? [])
  const activePlayerIds = Object.values(teamMembers).flat().filter((id) => !departed.has(id))
  const roundComplete = activePlayerIds.every((id) => pending[id] !== undefined)

  if (!roundComplete) {
    await ctx.updateSnap({ pendingRoundAnswers: pending })
    return { phaseChanged: null }
  }

  const nextSnap = await closeWhoKnowsRound(snap, teamMembers, question, pending, departed)
  await ctx.updateSnap(nextSnap)
  await prisma.game.update({ where: { id: gameId }, data: { phase: 'roundReveal' } })

  return { phaseChanged: 'roundReveal' }
}

/** Host força o fechamento da rodada: quem ainda não respondeu (AFK) entra
 * com resposta vazia — não conta ponto pro time, mas libera a revelação em
 * vez de travar esperando pra sempre. Autorização de host já foi conferida
 * pelo engine antes de despachar aqui. */
async function skipPendingAnswers(ctx: ModeActionContext): Promise<{ phaseChanged: 'roundReveal' | null }> {
  if (ctx.phase !== 'teamAnswering') throw new Error('Não é fase de respostas')
  const { gameId, snap } = ctx

  const teamMembers = (snap.teamMembers as Record<string, string[]>) ?? {}
  const roundQuestions = (snap.roundQuestions as { id: string; type: string; text: string; targetByTeam?: Record<string, string> }[]) ?? []
  const currentRoundIndex = (snap.currentRoundIndex as number) ?? 0
  const question = roundQuestions[currentRoundIndex]
  if (!question) throw new Error('Rodada inválida')

  const departed = new Set((snap.departedPlayerIds as string[] | undefined) ?? [])
  const activePlayerIds = Object.values(teamMembers).flat().filter((id) => !departed.has(id))
  const pending = { ...((snap.pendingRoundAnswers as Record<string, string>) ?? {}) }

  const stillMissing = activePlayerIds.filter((id) => pending[id] === undefined)
  if (stillMissing.length === 0) throw new Error('Todo mundo já respondeu')
  for (const id of stillMissing) pending[id] = ''

  const nextSnap = await closeWhoKnowsRound(snap, teamMembers, question, pending, departed)
  await ctx.updateSnap(nextSnap)
  await prisma.game.update({ where: { id: gameId }, data: { phase: 'roundReveal' } })

  return { phaseChanged: 'roundReveal' }
}

/** Avança um passo da revelação encenada (time a time). Quando todos os
 * times da rodada já foram revelados, fecha a rodada (soma placar) e ou
 * abre a próxima ou, se era a última, encerra a partida. Autorização de
 * host já foi conferida pelo engine antes de despachar aqui. */
async function advanceReveal(ctx: ModeActionContext): Promise<{ phaseChanged: 'roundReveal' | 'teamAnswering' | 'reveal' | null }> {
  if (ctx.phase !== 'roundReveal') throw new Error('Não é fase de revelação')
  const snap = ctx.snap
  const teamsCount = (snap.teamsCount as number) ?? 2
  const revealStep = (snap.revealStep as number) ?? 0

  if (revealStep < teamsCount) {
    await ctx.updateSnap({ revealStep: revealStep + 1 })
    return { phaseChanged: null }
  }

  // Todos os times desta rodada já revelados: fecha a rodada e soma o placar.
  const currentRoundResult = snap.currentRoundResult as {
    questionId: string
    type: string
    text: string
    teamResults: { teamId: string; matchCount: number; pointsAwarded: number }[]
  }
  const teamScores = { ...((snap.teamScores as Record<string, number>) ?? {}) }
  for (const tr of currentRoundResult.teamResults) {
    teamScores[tr.teamId] = (teamScores[tr.teamId] ?? 0) + tr.pointsAwarded
  }

  const roundHistory = [...((snap.roundHistory as unknown[]) ?? []), currentRoundResult]
  const currentRoundIndex = ((snap.currentRoundIndex as number) ?? 0) + 1
  const revealStartIndex = (((snap.revealStartIndex as number) ?? 0) + 1) % teamsCount
  const roundCount = (snap.roundCount as number) ?? 0

  const nextSnapPatch = {
    teamScores,
    roundHistory,
    currentRoundIndex,
    revealStartIndex,
    currentRoundResult: null,
    revealOrder: null,
    revealStep: 0,
  }

  if (currentRoundIndex >= roundCount) {
    await ctx.updateSnap(nextSnapPatch)
    await ctx.finalizeReveal()
    return { phaseChanged: 'reveal' }
  }

  await ctx.updateSnap(nextSnapPatch)
  await prisma.game.update({ where: { id: ctx.gameId }, data: { phase: 'teamAnswering' } })
  return { phaseChanged: 'teamAnswering' }
}

// who-knows-you: rodada em time — exclui quem saiu do "todo mundo respondeu"
// e do cálculo de match/pontos (o time é avaliado só por quem ainda está na sala)
async function onPlayerLeft(ctx: ModePlayerLeftContext): Promise<void> {
  if (ctx.phase !== 'teamAnswering') return
  const { snap, departedPlayerId } = ctx

  const teamMembers = (snap.teamMembers as Record<string, string[]> | undefined) ?? null
  if (!teamMembers) return
  const allPlayerIds = Object.values(teamMembers).flat()
  if (!allPlayerIds.includes(departedPlayerId)) return

  const departed = new Set([...((snap.departedPlayerIds as string[] | undefined) ?? []), departedPlayerId])
  const pending = (snap.pendingRoundAnswers as Record<string, string> | undefined) ?? {}
  const activePlayerIds = allPlayerIds.filter((id) => !departed.has(id))
  const roundComplete = activePlayerIds.every((id) => pending[id] !== undefined)

  if (!roundComplete) {
    await ctx.updateSnap({ departedPlayerIds: [...departed] })
    return
  }

  const roundQuestions = (snap.roundQuestions as { id: string; type: string; text: string; targetByTeam?: Record<string, string> }[] | undefined) ?? []
  const currentRoundIndex = (snap.currentRoundIndex as number | undefined) ?? 0
  const question = roundQuestions[currentRoundIndex]
  if (!question) return

  const nextSnap = await closeWhoKnowsRound(snap, teamMembers, question, pending, departed)
  await ctx.updateSnap(nextSnap)
  await prisma.game.update({ where: { id: ctx.gameId }, data: { phase: 'roundReveal' } })
}

export const whoKnowsYouMode: GameMode = {
  id: 'who-knows-you',
  name: 'Bronexão',
  description: 'Times de 2 ou 3. Responda sobre seus colegas e vejam se combinam.',
  minPlayers: 4,
  maxPlayers: 36,
  defaultImpostors: 0,

  configSchema: [
    {
      key: 'teamsCount',
      label: 'Número de times',
      type: 'number',
      defaultValue: 2,
      required: true,
    },
    {
      key: 'playersPerTeam',
      label: 'Jogadores por time',
      type: 'select',
      options: [
        { value: '2', label: '2 por time' },
        { value: '3', label: '3 por time' },
      ],
      defaultValue: '3',
      required: true,
    },
    {
      key: 'scoringMode',
      label: 'Modo de pontuação',
      type: 'select',
      options: [
        { value: 'mamao', label: 'Mamão com açúcar (2 de 3 = 5 pts, 3 de 3 = 10 pts)' },
        { value: 'melhores-amigos', label: 'Melhores amigos (só 3 de 3 = 10 pts)' },
      ],
      defaultValue: 'mamao',
      required: true,
    },
    {
      key: 'contentRating',
      label: 'Conteúdo das perguntas',
      type: 'select',
      options: [
        { value: 'family', label: 'Family friendly (só perguntas leves)' },
        { value: 'roupa-suja', label: 'Roupa suja (perguntas ácidas e pesadas também)' },
      ],
      defaultValue: 'family',
      required: true,
    },
  ],

  supportedWinRules: [],
  contentSources: ['library'],
  dealerMode: 'none',
  phases: ['setup', 'teamAnswering', 'roundReveal', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    const teamsCount = Math.max(2, Number(ctx.config.teamsCount ?? 2))
    const playersPerTeam = Math.max(2, Number(ctx.config.playersPerTeam ?? 3))

    if (ctx.players.length !== teamsCount * playersPerTeam) {
      throw new Error(
        `Times de ${playersPerTeam}: são necessários exatamente ${teamsCount * playersPerTeam} jogadores para ${teamsCount} times (há ${ctx.players.length})`,
      )
    }

    const shuffled = [...ctx.players].sort(() => Math.random() - 0.5)
    const teamOfPlayer: Record<string, string> = {}
    const teamMembers: Record<string, string[]> = {}
    for (let t = 0; t < teamsCount; t++) {
      const teamId = `team-${t + 1}`
      const members = shuffled.slice(t * playersPerTeam, (t + 1) * playersPerTeam).map((p) => p.id)
      teamMembers[teamId] = members
      for (const id of members) teamOfPlayer[id] = teamId
    }

    const assignments: RoleAssignment[] = ctx.players.map((p) => ({
      playerId: p.id,
      role: 'player',
      isDealer: false,
      secret: { teamId: teamOfPlayer[p.id] },
    }))

    const roundCount = Math.max(1, Number(ctx.config.rounds ?? 10))
    const scoringMode = (ctx.config.scoringMode as string) === 'melhores-amigos' ? 'melhores-amigos' : 'mamao'
    const contentRating = (ctx.config.contentRating as string) === 'roupa-suja' ? 'roupa-suja' : 'family'
    const allowedIntensities: WhoKnowsIntensity[] =
      contentRating === 'roupa-suja' ? ['leve', 'acida', 'dark', 'adult'] : ['leve']

    const drawn = drawQuestions(roundCount, allowedIntensities)
    const roundQuestions = drawn.map((q) => {
      if (q.type !== 'freeAboutMember') return { ...q }
      const targetByTeam: Record<string, string> = {}
      for (const teamId of Object.keys(teamMembers)) {
        const members = teamMembers[teamId]
        targetByTeam[teamId] = members[Math.floor(Math.random() * members.length)]
      }
      return { ...q, targetByTeam }
    })

    const teamScores: Record<string, number> = {}
    for (const teamId of Object.keys(teamMembers)) teamScores[teamId] = 0

    return {
      assignments,
      meta: {
        teamsCount,
        teamMembers,
        roundQuestions,
        roundCount,
        currentRoundIndex: 0,
        pendingRoundAnswers: {},
        roundHistory: [],
        teamScores,
        scoringMode,
        revealStartIndex: 0,
        revealOrder: null,
        revealStep: 0,
        departedPlayerIds: [],
      },
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const teamScores = (ctx.config.teamScores ?? {}) as Record<string, number>
    const entries = Object.entries(teamScores)
    if (entries.length === 0) {
      return { winner: 'draw', impostorIds: [], eliminatedId: null, reason: 'Nenhum time pontuou', teamScores }
    }
    const maxScore = Math.max(...entries.map(([, score]) => score))
    const topTeams = entries.filter(([, score]) => score === maxScore).map(([teamId]) => teamId)

    if (topTeams.length > 1) {
      return {
        winner: 'draw',
        impostorIds: [],
        eliminatedId: null,
        reason: `Empate entre ${topTeams.length} times com ${maxScore} pontos`,
        winnerTeamId: null,
        teamScores,
      }
    }

    return {
      winner: 'team',
      impostorIds: [],
      eliminatedId: null,
      reason: `${topTeams[0]} venceu com ${maxScore} pontos`,
      winnerTeamId: topTeams[0],
      teamScores,
    }
  },

  actions: { submitTeamAnswer, advanceReveal, skipPendingAnswers },
  onPlayerLeft,
}
