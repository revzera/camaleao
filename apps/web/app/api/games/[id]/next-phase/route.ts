import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { advancePhase } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

// Opcional: apps antigos e nativos não mandam corpo.
const bodySchema = z.object({ fromPhase: z.string().max(40).optional() })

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
    const nextPhase = await advancePhase(gameId, playerId, parsed.data.fromPhase)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    const roomCode = game?.room?.code
    if (roomCode) {
      try {
        await getRoomChannel(roomCode).publish('phase:changed', { phase: nextPhase, gameId })
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json({ phase: nextPhase })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao avançar fase'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
