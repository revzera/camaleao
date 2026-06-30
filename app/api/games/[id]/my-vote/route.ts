import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const vote = await prisma.vote.findFirst({
    where: { gameId, voterId: playerId },
    select: { targetId: true },
  })

  return NextResponse.json({ targetId: vote?.targetId ?? null })
}
