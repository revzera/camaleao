import type { GameMode, RoleAssignment, SetupContext, OutcomeContext } from '../types'
import { getRandomSet } from '../content/library/hidden-name'
import { resolveWinRule } from '../win-rules'

export const hiddenNameMode: GameMode = {
  id: 'hidden-name',
  name: 'Impostor Disfarçado',
  description: 'Todos recebem um nome. O impostor não sabe que é o impostor — ele tem um nome diferente.',
  minPlayers: 3,
  maxPlayers: 12,
  defaultImpostors: 1,

  configSchema: [
    {
      key: 'contentSource',
      label: 'Fonte de conteúdo',
      type: 'select',
      options: [
        { value: 'library', label: 'Biblioteca automática' },
        { value: 'hostCustom', label: 'Host escolhe os nomes' },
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
        { value: 'esporte', label: 'Esporte' },
        { value: 'quadrinhos', label: 'Super-heróis' },
        { value: 'cinema', label: 'Cinema & Animação' },
        { value: 'series', label: 'Séries' },
        { value: 'musica', label: 'Música' },
        { value: 'anime', label: 'Anime' },
        { value: 'tech', label: 'Tecnologia' },
        { value: 'brasil', label: 'Brasil' },
        { value: 'games', label: 'Games' },
        { value: 'geografia', label: 'Geografia' },
      ],
      defaultValue: '',
    },
    {
      key: 'commonTerm',
      label: 'Termo comum (civis receberão)',
      type: 'text',
      required: false,
    },
    {
      key: 'outlierTerm',
      label: 'Termo destoante (impostor receberá)',
      type: 'text',
      required: false,
    },
    {
      key: 'winRule',
      label: 'Regra de vitória',
      type: 'select',
      options: [
        { value: 'IMPOSTOR_VOTED_LOSES', label: 'A — Pegou, perdeu' },
        { value: 'IMPOSTOR_NOT_VOTED_WINS', label: 'C — Passou batido' },
        { value: 'TIE_NO_ELIMINATION', label: 'D — Empate sem eliminação' },
      ],
      defaultValue: 'IMPOSTOR_VOTED_LOSES',
      required: true,
    },
  ],

  supportedWinRules: ['IMPOSTOR_VOTED_LOSES', 'IMPOSTOR_NOT_VOTED_WINS', 'TIE_NO_ELIMINATION'],
  contentSources: ['library', 'hostCustom'],
  dealerMode: 'system',
  // clueGiving reaproveita a mesma máquina genérica do word-hint (turno em
  // ordem aleatória, N rodadas configuráveis pelo host) — cada jogador diz uma
  // palavra relacionada ao nome que recebeu, sem saber se é o comum ou o
  // destoante.
  phases: ['setup', 'clueGiving', 'discussion', 'voting', 'reveal'],

  setup(ctx: SetupContext): RoleAssignment[] {
    let commonTerm: string
    let outlierTerm: string
    let theme: string

    if (ctx.contentSource === 'hostCustom') {
      commonTerm = String(ctx.config.commonTerm ?? '').trim()
      outlierTerm = String(ctx.config.outlierTerm ?? '').trim()
      theme = 'personalizado'
      if (!commonTerm || !outlierTerm) throw new Error('Termo comum e destoante são obrigatórios')
    } else {
      const category = (ctx.config.category as string) || undefined
      const set = getRandomSet(category)
      commonTerm = set.common
      outlierTerm = set.outlier
      theme = set.theme
    }

    const count = Math.min(
      Math.max(1, Number(ctx.config.impostorCount ?? 1)),
      Math.floor((ctx.players.length - 1) / 2),
    )
    const shuffled = [...ctx.players].sort(() => Math.random() - 0.5)
    const impostorIds = new Set(shuffled.slice(0, count).map((p) => p.id))

    return ctx.players.map((p) => ({
      playerId: p.id,
      role: impostorIds.has(p.id) ? 'impostor' : 'civilian',
      isDealer: false,
      secret: {
        // Todos veem só "name" — o impostor não sabe que é o impostor
        name: impostorIds.has(p.id) ? outlierTerm : commonTerm,
        // Guardados para o reveal (nunca exibidos durante o jogo)
        commonTerm,
        outlierTerm,
        theme,
      },
    }))
  },

  resolveOutcome(ctx: OutcomeContext) {
    return resolveWinRule(ctx)
  },
}
