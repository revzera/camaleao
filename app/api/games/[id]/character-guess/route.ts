import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { submitCharacterGuess } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const bodySchema = z.object({ guess: z.string().min(1).max(60).trim() })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Palpite inválido' }, { status: 400 })

  try {
    const result = await submitCharacterGuess(gameId, playerId, parsed.data.guess)

    if (result.correct && !result.alreadySolved) {
      const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
      const roomCode = game?.room?.code
      if (roomCode) {
        try {
          await getRoomChannel(roomCode).publish('guess:correct', { gameId })
        } catch { /* Ably indisponível */ }
      }
    }

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao registrar palpite'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
