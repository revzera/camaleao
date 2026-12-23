import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { releaseCard } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

/** Quem leu a carta em voz alta abre a votação pra todos. */
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  try {
    const result = await releaseCard(gameId, playerId)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    if (game && result.phaseChanged) {
      try {
        await getRoomChannel(game.room.code).publish('phase:changed', { gameId, phase: result.phaseChanged })
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao liberar a votação'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
