import type { GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext } from '../types'
import { getRandomTop10List, getTop10ListById, top10Categories } from '../content/library/top10'
import type { MatchTarget } from '../content/library/fuzzy-match'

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
  ],

  supportedWinRules: [],
  contentSources: ['library', 'hostCustom'],
  dealerMode: 'system',
  phases: ['setup', 'answering', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    let title: string
    let targets: MatchTarget[]
    let valueLabel: string | undefined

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

      const list = listId ? getTop10ListById(listId) : getRandomTop10List(category, excludedCategories)
      if (!list) throw new Error('Lista não encontrada')

      title = list.title
      valueLabel = list.valueLabel
      targets = list.items.map((item) => ({
        id: item.name,
        names: [item.name, ...(item.aliases ?? [])],
        value: item.value,
      }))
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
        answerTurnOrder,
        currentTurnPlayerId: answerTurnOrder[0] ?? null,
        livesByPlayer,
        pendingAnswer: null,
      },
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    const lives = (ctx.config.livesByPlayer ?? {}) as Record<string, number>
    const livingIds = ctx.assignments
      .filter((a) => !a.isDealer && (lives[a.playerId] ?? 0) > 0)
      .map((a) => a.playerId)

    const winnerId = livingIds[0] ?? null
    return {
      winner: winnerId ? 'players' : 'draw',
      impostorIds: [],
      eliminatedId: null,
      reason: winnerId ? 'Último jogador de pé venceu' : 'Todos eliminados — empate',
      winnerPlayerIds: winnerId ? [winnerId] : [],
    }
  },
}
