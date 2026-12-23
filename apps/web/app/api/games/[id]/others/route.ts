import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { isParticipant } from '@/lib/game/participants'
import { getOthersCharacters } from '@/lib/game/engine'

// Quem Sou Eu: personagens já atribuídos aos OUTROS jogadores — nunca o
// próprio (ver §5 do CLAUDE.md; aqui o segredo de cada um é visível a todos
// menos a ele mesmo, o oposto do padrão /me).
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
    const others = await getOthersCharacters(gameId, playerId)
    return NextResponse.json({ others })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar personagens'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
