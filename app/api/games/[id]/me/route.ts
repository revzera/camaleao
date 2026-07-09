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

  const [assignment, game] = await Promise.all([
    prisma.assignment.findUnique({
      where: { gameId_playerId: { gameId, playerId } },
      select: { role: true, isDealer: true, secret: true },
    }),
    prisma.game.findUnique({ where: { id: gameId }, select: { modeId: true, phase: true } }),
  ])

  if (!assignment) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  // Quem Sou Eu: é o único jogador que NUNCA pode saber o próprio segredo —
  // todo mundo mais vê (via /others), só ele não, até a revelação final.
  if (game?.modeId === 'who-am-i' && game.phase !== 'reveal') {
    return NextResponse.json({ ...assignment, secret: { character: null } })
  }

  return NextResponse.json(assignment)
}
