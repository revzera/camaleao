import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel } from '@/lib/realtime/server'
import { tvStatus } from '@/lib/game/tv-status'

const bodySchema = z.object({ sessionMode: z.enum(['local', 'online']) })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Modo inválido' }, { status: 400 })

  const room = await prisma.room.findUnique({ where: { code: code.toUpperCase() } })
  if (!room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  if (room.hostPlayerId !== playerId) {
    return NextResponse.json({ error: 'Apenas o host pode mudar o modo de sessão' }, { status: 403 })
  }

  if (parsed.data.sessionMode === 'online' && tvStatus(room.config) === 'on') {
    return NextResponse.json({ error: 'Com a TV ligada, a sala é presencial' }, { status: 409 })
  }

  await prisma.room.update({ where: { id: room.id }, data: { sessionMode: parsed.data.sessionMode } })

  try {
    await getRoomChannel(code.toUpperCase()).publish('room:settings-updated', { sessionMode: parsed.data.sessionMode })
  } catch { /* Ably indisponível */ }

  return NextResponse.json({ ok: true })
}
