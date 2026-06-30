import type { GameMode, RoleAssignment, SetupContext, OutcomeContext } from '../types'
import { getRandomEntry } from '../content/library/word-hint'
import { resolveWinRule } from '../win-rules'

export const wordHintMode: GameMode = {
  id: 'word-hint',
  name: 'Palavra & Dica',
  description: 'Civis recebem a palavra secreta. O impostor recebe só uma dica.',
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
        { value: 'hostCustom', label: 'Host escolhe a palavra' },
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
        { value: 'personalidade', label: 'Personalidade' },
        { value: 'lugar', label: 'Lugar' },
        { value: 'objeto', label: 'Objeto' },
        { value: 'animal', label: 'Animal' },
        { value: 'comida', label: 'Comida' },
        { value: 'esporte', label: 'Esporte' },
      ],
      defaultValue: '',
    },
    {
      key: 'customWord',
      label: 'Palavra secreta',
      type: 'text',
      required: false,
    },
    {
      key: 'customHint',
      label: 'Dica para o impostor',
      type: 'text',
      required: false,
    },
    {
      key: 'winRule',
      label: 'Regra de vitória',
      type: 'select',
      options: [
        { value: 'IMPOSTOR_VOTED_LOSES', label: 'A — Pegou, perdeu' },
        { value: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS', label: 'B — Última chance' },
        { value: 'IMPOSTOR_NOT_VOTED_WINS', label: 'C — Passou batido' },
        { value: 'TIE_NO_ELIMINATION', label: 'D — Empate sem eliminação' },
      ],
      defaultValue: 'IMPOSTOR_VOTED_LOSES',
      required: true,
    },
  ],

  supportedWinRules: [
    'IMPOSTOR_VOTED_LOSES',
    'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
    'IMPOSTOR_NOT_VOTED_WINS',
    'TIE_NO_ELIMINATION',
  ],
  contentSources: ['library', 'hostCustom'],
  dealerMode: 'system',
  phases: ['setup', 'clueGiving', 'discussion', 'voting', 'reveal'],

  setup(ctx: SetupContext): RoleAssignment[] {
    let word: string
    let hint: string

    if (ctx.contentSource === 'hostCustom') {
      word = String(ctx.config.customWord ?? '').trim()
      hint = String(ctx.config.customHint ?? '').trim()
      if (!word || !hint) throw new Error('Palavra e dica são obrigatórias no modo hostCustom')
    } else {
      const category = (ctx.config.category as string) || undefined
      const entry = getRandomEntry(category)
      word = entry.word
      hint = entry.hint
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
      secret: impostorIds.has(p.id) ? { hint, label: 'dica' } : { word, label: 'palavra' },
    }))
  },

  resolveOutcome(ctx: OutcomeContext) {
    return resolveWinRule(ctx)
  },
}
