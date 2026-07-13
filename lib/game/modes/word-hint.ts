import type { GameMode, SetupContext, SetupResult, OutcomeContext } from '../types'
import { drawEntry, wordHintEntryId, wordHintLibrary } from '../content/library/word-hint'
import { drawQuestions } from '../content/library/word-hint-questions'
import { resolveWinRule } from '../win-rules'

export const wordHintMode: GameMode = {
  id: 'word-hint',
  name: 'Camaleão',
  description: 'Civis recebem o lugar secreto. O impostor recebe só uma dica.',
  minPlayers: 3,
  maxPlayers: 12,
  defaultImpostors: 1,
  rotateTurnOrderPerRound: true,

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
      options: [{ value: 'lugar', label: 'Lugar' }],
      defaultValue: 'lugar',
    },
    {
      key: 'customWord',
      label: 'Lugar secreto',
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
      key: 'customQuestions',
      label: 'Perguntas personalizadas (uma por linha, opcional)',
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

  setup(ctx: SetupContext): SetupResult {
    let word: string
    let hint: string
    let roomConfigPatch: Record<string, unknown> | undefined
    let contentUsageIds: string[] | undefined

    if (ctx.contentSource === 'hostCustom') {
      word = String(ctx.config.customWord ?? '').trim()
      hint = String(ctx.config.customHint ?? '').trim()
      if (!word || !hint) throw new Error('Lugar e dica são obrigatórios no modo hostCustom')
    } else {
      const category = (ctx.config.category as string) || 'lugar'
      // Não repete a mesma palavra enquanto a sala estiver jogando este modo
      // (mesmo padrão de quem-sabe-mais): exclusão dura só se ainda sobrar
      // opção suficiente (aqui, 1 entrada) — senão reinicia o ciclo em vez de
      // travar o início da partida.
      const previouslyUsed = (ctx.roomConfig.whUsedWordIds as string[] | undefined) ?? []
      const byCategory = wordHintLibrary.filter((e) => e.category === category)
      const stillAvailable = byCategory.filter((e) => !previouslyUsed.includes(wordHintEntryId(e))).length
      const excludeIds = stillAvailable >= 1 ? previouslyUsed : []
      const entry = drawEntry(category, excludeIds, ctx.contentUsage)
      word = entry.word
      hint = entry.hint
      const entryId = wordHintEntryId(entry)
      roomConfigPatch = { whUsedWordIds: [...excludeIds, entryId] }
      contentUsageIds = [entryId]
    }

    const count = Math.min(
      Math.max(1, Number(ctx.config.impostorCount ?? 1)),
      Math.floor((ctx.players.length - 1) / 2),
    )

    const shuffled = [...ctx.players].sort(() => Math.random() - 0.5)
    const impostorIds = new Set(shuffled.slice(0, count).map((p) => p.id))

    // Perguntas coringa da rodada: uma por rodada (host pode digitar as suas;
    // completa com a biblioteca se faltar alguma pra bater com o nº de rodadas).
    const rounds = Math.max(1, Number(ctx.config.rounds ?? 3))
    const customQuestionsRaw = String(ctx.config.customQuestions ?? '')
    const customQuestions = customQuestionsRaw
      .split('\n')
      .map((q) => q.trim())
      .filter(Boolean)
      .slice(0, rounds)
    const roundQuestions =
      customQuestions.length >= rounds
        ? customQuestions
        : [...customQuestions, ...drawQuestions(rounds - customQuestions.length)]

    return {
      assignments: ctx.players.map((p) => ({
        playerId: p.id,
        role: impostorIds.has(p.id) ? 'impostor' : 'civilian',
        isDealer: false,
        secret: impostorIds.has(p.id) ? { hint, label: 'dica' } : { word, label: 'palavra' },
      })),
      meta: { roundQuestions },
      ...(roomConfigPatch ? { roomConfigPatch } : {}),
      ...(contentUsageIds ? { contentUsageIds } : {}),
    }
  },

  resolveOutcome(ctx: OutcomeContext) {
    return resolveWinRule(ctx)
  },
}
