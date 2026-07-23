import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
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
  teamsCount: z.number().int().min(2).max(12).optional(),
  playersPerTeam: z.number().int().min(2).max(3).optional(),
  scoringMode: z.enum(['mamao', 'melhores-amigos']).optional(),
  contentRating: z.enum(['family', 'roupa-suja']).optional(),
  answerTimeSec: z.number().int().min(0).max(120).optional(),
  qsmScoringMode: z.enum(['coins', 'closest-farthest']).optional(),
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

  await prisma.room.update({
    where: { id: room.id },
    data: { modeId: parsed.data.modeId, config: parsed.data as unknown as Prisma.InputJsonValue },
  })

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
