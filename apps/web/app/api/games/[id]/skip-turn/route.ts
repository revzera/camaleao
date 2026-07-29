import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { skipTurn } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  try {
    const result = await skipTurn(id, playerId)

    const game = await prisma.game.findUnique({
      where: { id },
      include: { room: { select: { code: true } } },
    })
    if (game?.room.code) {
      const event = result.phaseChanged ? 'phase:changed' : 'turn:changed'
      await getRoomChannel(game.room.code).publish(event, {
        phase: result.phaseChanged ?? 'clueGiving',
      }).catch(() => null)
    }

    return NextResponse.json({ ok: true, phaseChanged: result.phaseChanged })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Erro' }, { status: 400 })
  }
}
