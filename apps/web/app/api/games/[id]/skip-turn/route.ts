import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { skipTurn } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const bodySchema = z.object({ turn: z.number().int().min(0).optional() })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const parsed = bodySchema.safeParse((await req.json().catch(() => null)) ?? {})
  if (!parsed.success) return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })

  try {
    const result = await skipTurn(id, playerId, parsed.data.turn)

    const game = await prisma.game.findUnique({
      where: { id },
      include: { room: { select: { code: true } } },
    })
    if (game?.room.code) {
      const event = result.phaseChanged ? 'phase:changed' : 'turn:changed'
      try {
        await getRoomChannel(game.room.code).publish(event, { gameId: id, phase: result.phaseChanged ?? 'clueGiving' })
      } catch { /* Ably indisponível: a vez já passou, os outros veem no próximo poll */ }
    }

    return NextResponse.json({ ok: true, phaseChanged: result.phaseChanged })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Erro' }, { status: 400 })
  }
}
