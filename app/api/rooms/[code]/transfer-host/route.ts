import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel, isPresentInAbly } from '@/lib/realtime/server'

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

  // Permite transferência apenas se o host atual está de fato desconectado.
  // `Player.connected` no Postgres é só um espelho que qualquer jogador da
  // sala pode setar pra qualquer outro (ver POST /api/rooms/[code]/presence)
  // — não é confiável sozinho pra uma ação sensível como esta. A fonte de
  // verdade é a presença real no Ably (token escopado por clientId, não
  // forjável por outro cliente). Só cai pro campo do Postgres se o Ably
  // estiver inacessível (não configurado em dev, ou instabilidade do
  // serviço) — nesse caso mantém o comportamento anterior como fallback.
  if (currentHost) {
    const reallyPresent = await isPresentInAbly(code.toUpperCase(), currentHost.id)
    const stillConnected = reallyPresent ?? currentHost.connected
    if (stillConnected) {
      return NextResponse.json({ error: 'O host ainda está conectado' }, { status: 409 })
    }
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
