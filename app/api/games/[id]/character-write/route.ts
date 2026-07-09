import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { submitCharacterWrite } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const bodySchema = z.object({ character: z.string().min(1).max(60).trim() })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Personagem inválido' }, { status: 400 })

  try {
    const { phaseChanged } = await submitCharacterWrite(gameId, playerId, parsed.data.character)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    const roomCode = game?.room?.code
    if (roomCode) {
      try {
        if (phaseChanged) {
          await getRoomChannel(roomCode).publish('phase:changed', { phase: phaseChanged, gameId })
        } else {
          await getRoomChannel(roomCode).publish('character:assigned', { gameId })
        }
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json({ ok: true, phaseChanged })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao escrever personagem'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
