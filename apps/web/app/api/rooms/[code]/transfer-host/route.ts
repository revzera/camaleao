import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { moveHost } from '@/lib/game/host'
import { getRoomChannel, isPresentInAbly } from '@/lib/realtime/server'

/** Com `toPlayerId`, o host passa a coroa. Sem corpo, quem chama assume o lugar
 *  de um host que caiu. */
const bodySchema = z.object({ toPlayerId: z.string().min(1).max(60).optional() })

const PROBLEMS = {
  'not-host': ['O host já mudou', 409],
  gone: ['Essa pessoa saiu da sala', 404],
  playing: ['Só dá pra passar o host no lobby', 409],
} as const

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const code = (await params).code.toUpperCase()
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const parsed = bodySchema.safeParse((await req.json().catch(() => null)) ?? {})
  if (!parsed.success) return NextResponse.json({ error: 'Inválido' }, { status: 400 })
  const { toPlayerId } = parsed.data

  const room = await prisma.room.findUnique({ where: { code }, include: { players: true } })
  if (!room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  if (!room.players.some((p) => p.id === playerId)) {
    return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 403 })
  }

  if (toPlayerId) {
    if (room.hostPlayerId !== playerId) return NextResponse.json({ error: 'Só o host pode passar o host' }, { status: 403 })
  } else {
    // Assumir só vale se o host caiu de fato. `Player.connected` no Postgres é
    // só um espelho que qualquer jogador da sala pode setar pra qualquer outro
    // (ver POST /api/rooms/[code]/presence), não serve sozinho pra uma ação
    // sensível. A fonte de verdade é a presença no Ably; o campo do Postgres só
    // entra se o Ably estiver inacessível.
    const currentHost = room.players.find((p) => p.id === room.hostPlayerId)
    if (currentHost) {
      const stillConnected = (await isPresentInAbly(code, currentHost.id)) ?? currentHost.connected
      if (stillConnected) return NextResponse.json({ error: 'O host ainda está conectado' }, { status: 409 })
    }
  }

  const newHostId = toPlayerId ?? playerId
  const result = await moveHost(room.id, room.hostPlayerId, newHostId, { lobbyOnly: !!toPlayerId })
  if (result !== 'ok') {
    const [error, status] = PROBLEMS[result]
    return NextResponse.json({ error }, { status })
  }

  try {
    await getRoomChannel(code).publish('host:transferred', { newHostId })
  } catch { /* ignora */ }

  return NextResponse.json({ ok: true, newHostId })
}
