import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { getGuessStatus } from '@/lib/game/engine'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  try {
    const status = await getGuessStatus(gameId, playerId)
    return NextResponse.json(status)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar status'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
