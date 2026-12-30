import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'

const bodySchema = z.object({ payload: z.record(z.string(), z.unknown()) })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Conteúdo inválido' }, { status: 400 })

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    select: { modeId: true, configSnap: true, assignments: { where: { playerId }, select: { playerId: true } } },
  })
  if (!game) return NextResponse.json({ error: 'Partida não encontrada' }, { status: 404 })
  if (game.assignments.length === 0) {
    return NextResponse.json({ error: 'Você não está nessa partida' }, { status: 403 })
  }

  await prisma.flaggedContent.create({
    data: {
      gameId,
      playerId,
      modeId: game.modeId,
      // O retrato da partida diz qual lista, pergunta ou carta estava na mesa.
      payload: { ...parsed.data.payload, game: game.configSnap } as unknown as Prisma.InputJsonValue,
    },
  })

  return NextResponse.json({ ok: true })
}
