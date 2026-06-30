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

  const assignment = await prisma.assignment.findUnique({
    where: { gameId_playerId: { gameId, playerId } },
    select: { role: true, isDealer: true, secret: true },
  })

  if (!assignment) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  return NextResponse.json(assignment)
}
