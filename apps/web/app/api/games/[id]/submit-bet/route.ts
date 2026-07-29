import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { submitBet } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const bodySchema = z.object({
  targetPlayerId: z.string().min(1),
  amount: z.number().int().nonnegative(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Aposta inválida' }, { status: 400 })

  try {
    const result = await submitBet(gameId, playerId, parsed.data.targetPlayerId, parsed.data.amount)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    const roomCode = game?.room?.code
    if (roomCode) {
      try {
        if (result.phaseChanged) {
          await getRoomChannel(roomCode).publish('phase:changed', { gameId, phase: result.phaseChanged })
        } else {
          await getRoomChannel(roomCode).publish('bet:submitted', { gameId })
        }
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao enviar aposta'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
