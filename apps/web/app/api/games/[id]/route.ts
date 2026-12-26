import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { getGameWire } from '@/lib/game/wire'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const state = await getGameWire(id)
  if (!state) return NextResponse.json({ error: 'Jogo não encontrado' }, { status: 404 })

  // Valida que o jogador está na sala
  const inRoom = state.players.some((p) => p.id === playerId)
  if (!inRoom) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  return NextResponse.json(state)
}
