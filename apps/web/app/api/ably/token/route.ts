import { NextResponse } from 'next/server'
import Ably from 'ably'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'

export async function GET() {
  const playerId = await getPlayerId()
  if (!playerId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const key = process.env.ABLY_API_KEY
  if (!key) {
    return NextResponse.json({ error: 'Ably não configurado' }, { status: 503 })
  }

  const player = await prisma.player.findUnique({
    where: { id: playerId },
    select: { room: { select: { code: true } } },
  })
  if (!player) return NextResponse.json({ error: 'Você não está em nenhuma sala' }, { status: 403 })

  const client = new Ably.Rest({ key })
  const tokenRequest = await client.auth.createTokenRequest({
    clientId: playerId,
    // Só ouvir e marcar presença, e só na própria sala. Quem publica eventos é
    // sempre o servidor: com permissão de publicar, um jogador forjaria um
    // "player:kicked" e derrubaria outro.
    capability: { [`room:${player.room.code}`]: ['subscribe', 'presence'] },
  })

  return NextResponse.json(tokenRequest)
}
