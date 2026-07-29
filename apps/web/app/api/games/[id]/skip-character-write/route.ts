import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { skipPendingCharacterWrites } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  try {
    const result = await skipPendingCharacterWrites(gameId, playerId)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    const roomCode = game?.room?.code
    if (roomCode) {
      try {
        if (result.phaseChanged) {
          await getRoomChannel(roomCode).publish('phase:changed', { phase: result.phaseChanged, gameId })
        } else {
          await getRoomChannel(roomCode).publish('character:assigned', { gameId })
        }
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao pular'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
