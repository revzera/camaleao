import { NextRequest, NextResponse } from 'next/server'
import { getRoomPublicState } from '@/lib/game/rooms'
import { getPlayerId } from '@/lib/session'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const playerId = await getPlayerId()
  const room = await getRoomPublicState(code, playerId)

  if (!room) {
    return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  }

  return NextResponse.json(room)
}
