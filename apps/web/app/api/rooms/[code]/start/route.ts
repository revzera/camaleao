import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { startGame } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import type { WinRuleId, ContentSourceType } from '@/lib/game/types'

const bodySchema = z.object({
  modeId: z.string().min(1),
  winRule: z
    .enum([
      'IMPOSTOR_VOTED_LOSES',
      'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      'IMPOSTOR_NOT_VOTED_WINS',
      'TIE_NO_ELIMINATION',
      'TIE_REVOTE',
    ])
    .optional(),
  contentSource: z.enum(['library', 'hostCustom']),
  impostorCount: z.number().int().min(1).max(8).optional(),
  rounds: z.number().int().min(1).max(20).optional(),
  category: z.string().optional(),
  // word-hint
  customWord: z.string().max(60).optional(),
  customHint: z.string().max(200).optional(),
  customQuestions: z.string().max(2000).optional(),
  // hidden-name
  commonTerm: z.string().max(60).optional(),
  outlierTerm: z.string().max(60).optional(),
  // top10-duvido
  customItems: z.string().max(2000).optional(),
  livesPerPlayer: z.number().int().min(1).max(9).optional(),
  top10EndRule: z.enum(['lives', 'list']).optional(),
  listId: z.string().optional(),
  excludedCategories: z.array(z.string()).optional(),
  // who-knows-you
  teamsCount: z.number().int().min(2).max(12).optional(),
  playersPerTeam: z.number().int().min(2).max(3).optional(),
  scoringMode: z.enum(['mamao', 'melhores-amigos']).optional(),
  contentRating: z.enum(['family', 'roupa-suja']).optional(),
  answerTimeSec: z.number().int().min(0).max(120).optional(),
  qsmScoringMode: z.enum(['coins', 'closest-farthest']).optional(),
  // amigo-da-onca
  oncaReaderId: z.string().max(60).nullable().optional(),
  oncaAdult: z.boolean().optional(),
  oncaGoal: z.union([z.literal(4), z.literal(5), z.literal(7)]).optional(),
  // pistas
  pistasGuess: z.enum(['vez', 'livre']).optional(),
  pistasJudge: z.enum(['mediador', 'app']).optional(),
  pistasPowers: z.boolean().optional(),
  pistasGoal: z.union([z.literal(30), z.literal(50), z.literal(70)]).optional(),
  // na-medida
  medidaStyle: z.enum(['situacao', 'opostos']).optional(),
  medidaLength: z.enum(['uma', 'duas', 'oito']).optional(),
  // ranking-maluco
  rankStyle: z.enum(['misto', 'prontas', 'escritas']).optional(),
  rankLength: z.enum(['uma', 'duas', 'oito']).optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Config inválida' }, { status: 400 })

  try {
    const game = await startGame(code.toUpperCase(), playerId, {
      modeId: parsed.data.modeId,
      winRule: parsed.data.winRule as WinRuleId | undefined,
      contentSource: parsed.data.contentSource as ContentSourceType,
      impostorCount: parsed.data.impostorCount,
      rounds: parsed.data.rounds,
      category: parsed.data.category,
      customWord: parsed.data.customWord,
      customHint: parsed.data.customHint,
      customQuestions: parsed.data.customQuestions,
      commonTerm: parsed.data.commonTerm,
      outlierTerm: parsed.data.outlierTerm,
      customItems: parsed.data.customItems,
      livesPerPlayer: parsed.data.livesPerPlayer,
      top10EndRule: parsed.data.top10EndRule,
      listId: parsed.data.listId,
      excludedCategories: parsed.data.excludedCategories,
      teamsCount: parsed.data.teamsCount,
      playersPerTeam: parsed.data.playersPerTeam,
      scoringMode: parsed.data.scoringMode,
      contentRating: parsed.data.contentRating,
      answerTimeSec: parsed.data.answerTimeSec,
      qsmScoringMode: parsed.data.qsmScoringMode,
      oncaReaderId: parsed.data.oncaReaderId,
      oncaAdult: parsed.data.oncaAdult,
      oncaGoal: parsed.data.oncaGoal,
      pistasGuess: parsed.data.pistasGuess,
      pistasJudge: parsed.data.pistasJudge,
      pistasPowers: parsed.data.pistasPowers,
      pistasGoal: parsed.data.pistasGoal,
      medidaStyle: parsed.data.medidaStyle,
      medidaLength: parsed.data.medidaLength,
    })

    try {
      await getRoomChannel(code.toUpperCase()).publish('game:started', { gameId: game.id })
    } catch {
      // Ably indisponível — ignora
    }

    return NextResponse.json({ gameId: game.id }, { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao iniciar jogo'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
