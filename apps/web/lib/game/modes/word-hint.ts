import type { GameMode, SetupContext, SetupResult, OutcomeContext } from '../types'
import { drawContent, slugId } from '../content/draw'
import { roundOfTurn } from '../turns'
import { wordHintEntryId, wordHintLibrary } from '../content/library/word-hint'
import { wordHintQuestions } from '../content/library/word-hint-questions'
import { resolveWinRule } from '../win-rules'

/** Mesmo espaço de ids das palavras, por isso o prefixo. */
const questionId = (text: string) => `pergunta:${slugId(text)}`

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
    let wordId: string | null = null
    const roomConfigPatch: Record<string, unknown> = {}

    if (ctx.contentSource === 'hostCustom') {
      word = String(ctx.config.customWord ?? '').trim()
      hint = String(ctx.config.customHint ?? '').trim()
      if (!word || !hint) throw new Error('Lugar e dica são obrigatórios no modo hostCustom')
    } else {
      const category = (ctx.config.category as string) || 'lugar'
      const drawn = drawContent({
        pool: wordHintLibrary.filter((e) => e.category === category),
        idOf: wordHintEntryId,
        usedInRoom: ctx.roomConfig.whUsedWordIds as string[] | undefined,
        memory: ctx.memory,
      })
      const entry = drawn.items[0]
      if (!entry) throw new Error(`Categoria sem entradas: ${category}`)
      word = entry.word
      hint = entry.hint
      wordId = wordHintEntryId(entry)
      roomConfigPatch.whUsedWordIds = drawn.usedInRoom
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
    const missing = rounds - customQuestions.length
    let libraryQuestions: string[] = []
    if (missing > 0) {
      const drawn = drawContent({
        pool: wordHintQuestions,
        idOf: questionId,
        count: missing,
        usedInRoom: ctx.roomConfig.whUsedQuestionIds as string[] | undefined,
        memory: ctx.memory,
      })
      libraryQuestions = drawn.items
      roomConfigPatch.whUsedQuestionIds = drawn.usedInRoom
    }
    const roundQuestions = [...customQuestions, ...libraryQuestions]

    return {
      assignments: ctx.players.map((p) => ({
        playerId: p.id,
        role: impostorIds.has(p.id) ? 'impostor' : 'civilian',
        isDealer: false,
        secret: impostorIds.has(p.id) ? { hint, label: 'dica' } : { word, label: 'palavra' },
      })),
      // As perguntas digitadas pelo host não têm id: não são da biblioteca.
      meta: { roundQuestions, whWordId: wordId, whQuestionIds: [...customQuestions.map(() => null), ...libraryQuestions.map(questionId)] },
      roomConfigPatch,
    }
  },

  shownContent({ snap }) {
    const word = snap.whWordId as string | null | undefined
    const round = roundOfTurn((snap.turnOrder as string[] | undefined) ?? [], (snap.turnIndex as number | undefined) ?? 0)
    const questions = ((snap.whQuestionIds as (string | null)[] | undefined) ?? []).slice(0, round + 1)
    return [word, ...questions].filter((id) => typeof id === 'string').map((id) => ({ id }))
  },

  resolveOutcome(ctx: OutcomeContext) {
    return resolveWinRule(ctx)
  },
}
