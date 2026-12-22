import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { submitAnswer } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const bodySchema = z.object({ text: z.string().min(1).max(80).trim() })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Texto inválido' }, { status: 400 })

  try {
    const { phaseChanged } = await submitAnswer(gameId, playerId, parsed.data.text)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    const roomCode = game?.room?.code
    if (roomCode) {
      try {
        await getRoomChannel(roomCode).publish('answer:submitted', { gameId })
        if (phaseChanged) await getRoomChannel(roomCode).publish('phase:changed', { phase: phaseChanged, gameId })
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao enviar resposta'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
