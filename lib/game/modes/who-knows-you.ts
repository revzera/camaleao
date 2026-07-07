import type { GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext } from '../types'
import { drawQuestions, type WhoKnowsIntensity } from '../content/library/who-knows-you'

export const whoKnowsYouMode: GameMode = {
  id: 'who-knows-you',
  name: 'Bronexão',
  description: 'Times de 3. Responda sobre seus colegas e vejam se combinam.',
  minPlayers: 6,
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
    const playersPerTeam = 3

    if (ctx.players.length !== teamsCount * playersPerTeam) {
      throw new Error(
        `Times de 3: são necessários exatamente ${teamsCount * playersPerTeam} jogadores para ${teamsCount} times (há ${ctx.players.length})`,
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
}
