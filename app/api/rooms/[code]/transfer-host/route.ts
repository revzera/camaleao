import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel } from '@/lib/realtime/server'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const room = await prisma.room.findUnique({
    where: { code: code.toUpperCase() },
    include: { players: { orderBy: { joinedAt: 'asc' } } },
  })
  if (!room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })

  const currentHost = room.players.find((p) => p.id === room.hostPlayerId)
  const requester = room.players.find((p) => p.id === playerId)

  if (!requester) return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 403 })

  // Permite transferência apenas se o host atual está desconectado
  if (currentHost?.connected) {
    return NextResponse.json({ error: 'O host ainda está conectado' }, { status: 409 })
  }

  await prisma.$transaction([
    prisma.room.update({ where: { id: room.id }, data: { hostPlayerId: playerId } }),
    prisma.player.update({ where: { id: playerId }, data: { isHost: true } }),
    ...(currentHost
      ? [prisma.player.update({ where: { id: currentHost.id }, data: { isHost: false } })]
      : []),
  ])

  try {
    await getRoomChannel(code.toUpperCase()).publish('host:transferred', { newHostId: playerId })
  } catch { /* ignora */ }

  return NextResponse.json({ ok: true, newHostId: playerId })
}
