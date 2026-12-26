import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel } from '@/lib/realtime/server'

const bodySchema = z.object({
  modeId: z.string().min(1),
  winRule: z.string().optional(),
  contentSource: z.enum(['library', 'hostCustom']).optional(),
  category: z.string().optional(),
  contentGranularity: z.enum(['random', 'specific']).optional(),
  selectedListId: z.string().nullable().optional(),
  excludedCategories: z.array(z.string()).optional(),
  rounds: z.number().int().min(1).max(20).optional(),
  impostorCount: z.number().int().min(0).max(8).optional(),
  livesPerPlayer: z.number().int().min(1).max(9).optional(),
  top10EndRule: z.enum(['lives', 'list']).optional(),
  teamsCount: z.number().int().min(2).max(12).optional(),
  playersPerTeam: z.number().int().min(2).max(3).optional(),
  scoringMode: z.enum(['mamao', 'melhores-amigos']).optional(),
  contentRating: z.enum(['family', 'roupa-suja']).optional(),
  answerTimeSec: z.number().int().min(0).max(120).optional(),
  qsmScoringMode: z.enum(['coins', 'closest-farthest']).optional(),
  oncaReaderId: z.string().max(60).nullable().optional(),
  oncaAdult: z.boolean().optional(),
  oncaGoal: z.union([z.literal(4), z.literal(5), z.literal(7)]).optional(),
  pistasGuess: z.enum(['vez', 'livre']).optional(),
  pistasJudge: z.enum(['mediador', 'app']).nullable().optional(),
  pistasPowers: z.boolean().optional(),
  pistasGoal: z.union([z.literal(30), z.literal(50), z.literal(70)]).optional(),
  medidaStyle: z.enum(['situacao', 'opostos']).optional(),
  medidaLength: z.enum(['uma', 'duas', 'oito']).nullable().optional(),
  /** As regras escolhidas numa linha, pra TV mostrar. */
  summary: z.string().max(300).optional(),
  customFieldValues: z.record(z.string().max(60), z.string().max(2000)).optional(),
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
  if (!parsed.success) {
    return NextResponse.json({ error: 'Config inválida' }, { status: 400 })
  }

  const room = await prisma.room.findUnique({ where: { code: code.toUpperCase() } })
  if (!room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  if (room.hostPlayerId !== playerId) {
    return NextResponse.json({ error: 'Apenas o host pode alterar a configuração' }, { status: 403 })
  }
  if (room.status !== 'LOBBY') {
    return NextResponse.json({ error: 'Jogo já em andamento' }, { status: 400 })
  }

  // Merge raso com o config já persistido — nunca overwrite total. Além do
  // rascunho de lobby (o que este endpoint escreve), Room.config também
  // guarda memória de anti-repetição entre partidas (ex.: qsmUsedQuestionIds,
  // whUsedWordIds, t10UsedListIds, hnUsedSetIds, wkyUsedQuestionIds — ver
  // SetupResult.roomConfigPatch). Um overwrite aqui apagava esse histórico
  // toda vez que o host mexesse em qualquer campo do lobby entre partidas.
  // É um UPDATE só (sem ler antes) pra não apagar um "Quero esse" que chegue
  // no mesmo instante (ver wish/route.ts).
  await prisma.$executeRaw`
    UPDATE "Room"
    SET "modeId" = ${parsed.data.modeId}, config = COALESCE(config, '{}'::jsonb) || ${JSON.stringify(parsed.data)}::jsonb
    WHERE id = ${room.id} AND status = 'LOBBY' AND "hostPlayerId" = ${playerId}`

  // customFieldValues carrega o conteúdo secreto do modo hostCustom (palavra,
  // dica, termos) que o host está digitando — NUNCA pode ir pro canal Ably
  // público (ver §5 do CLAUDE.md). Os demais jogadores só espelham o resto
  // do rascunho de configuração.
  const { customFieldValues: _omit, ...publicConfig } = parsed.data
  try {
    await getRoomChannel(code.toUpperCase()).publish('lobby:config-updated', publicConfig)
  } catch { /* Ably indisponível */ }

  return NextResponse.json({ ok: true })
}
