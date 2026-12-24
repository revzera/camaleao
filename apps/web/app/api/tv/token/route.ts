import { NextResponse } from 'next/server'
import Ably from 'ably'
import { prisma } from '@/lib/db/prisma'
import { getTvRoomId } from '@/lib/game/tv'

export async function GET() {
  const roomId = await getTvRoomId()
  const room = roomId ? await prisma.room.findUnique({ where: { id: roomId }, select: { code: true } }) : null
  if (!room) return NextResponse.json({ error: 'Esta TV não está em nenhuma sala' }, { status: 401 })

  const key = process.env.ABLY_API_KEY
  if (!key) return NextResponse.json({ error: 'Ably não configurado' }, { status: 503 })

  // Só ouve, e só a própria sala. Nem presença: a TV não é gente.
  const tokenRequest = await new Ably.Rest({ key }).auth.createTokenRequest({
    clientId: `tv:${roomId}`,
    capability: { [`room:${room.code}`]: ['subscribe'] },
  })
  return NextResponse.json(tokenRequest)
}
