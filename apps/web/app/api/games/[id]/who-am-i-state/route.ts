import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { isParticipant } from '@/lib/game/participants'
import { getWhoAmIState } from '@/lib/game/engine'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  if (!(await isParticipant(gameId, playerId))) {
    return NextResponse.json({ error: 'Você não está nesta partida' }, { status: 403 })
  }

  try {
    const state = await getWhoAmIState(gameId, playerId)
    return NextResponse.json(state)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar estado'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
