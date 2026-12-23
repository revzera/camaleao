import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { advanceReveal } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

// Opcional: apps antigos não mandam corpo.
const bodySchema = z.object({ fromKey: z.string().max(60).optional() })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const parsed = bodySchema.safeParse((await req.json().catch(() => null)) ?? {})
  if (!parsed.success) return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })

  try {
    const result = await advanceReveal(gameId, playerId, parsed.data.fromKey)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    const roomCode = game?.room?.code
    if (roomCode) {
      try {
        await getRoomChannel(roomCode).publish('phase:changed', { gameId })
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao revelar'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
