import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { getPublicGameState } from '@/lib/game/engine'
import { prisma } from '@/lib/db/prisma'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const state = await getPublicGameState(id)
  if (!state) return NextResponse.json({ error: 'Jogo não encontrado' }, { status: 404 })

  // Valida que o jogador está na sala
  const inRoom = state.players.some((p) => p.id === playerId)
  if (!inRoom) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  // `serverNow` deixa o cliente calcular o quanto o próprio relógio do
  // aparelho está dessincronizado do servidor — ver ajuste em game-screen.tsx.
  // Sem isso, a barra/anel de contagem regressiva (turnExpiresAt/votingExpiresAt)
  // usa Date.now() cru do dispositivo: um celular com o relógio atrasado
  // mostra "sobra tempo" quando o prazo real (sempre decidido pelo servidor,
  // nunca pelo cliente) já venceu — foi visto em produção no timer do
  // top10-duvido (ver [[project-top10-duvido-timer]]).
  return NextResponse.json({ ...state, serverNow: Date.now() })
}
