import { NextRequest, NextResponse } from 'next/server'
import { getRoomPublicState } from '@/lib/game/rooms'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const room = await getRoomPublicState(code)

  if (!room) {
    return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  }

  return NextResponse.json(room)
}
