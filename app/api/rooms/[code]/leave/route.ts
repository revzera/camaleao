import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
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

  const player = room.players.find((p) => p.id === playerId)
  if (!player) return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 404 })

  // Se o host sair, passa o host para o próximo jogador
  if (player.isHost) {
    const next = room.players.find((p) => p.id !== playerId)
    if (next) {
      await prisma.player.update({ where: { id: next.id }, data: { isHost: true } })
      await prisma.room.update({ where: { id: room.id }, data: { hostPlayerId: next.id } })
    }
  }

  await prisma.player.delete({ where: { id: playerId } })

  const cookieStore = await cookies()
  cookieStore.delete('playerId')

  try {
    await getRoomChannel(code.toUpperCase()).publish('player:left', { playerId })
  } catch { /* ignora */ }

  return NextResponse.json({ ok: true })
}
