import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { ensureHost } from '@/lib/game/host'
import { getRoomChannel } from '@/lib/realtime/server'

const bodySchema = z.object({ targetPlayerId: z.string() })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Inválido' }, { status: 400 })

  const { targetPlayerId } = parsed.data

  const room = await prisma.room.findUnique({
    where: { code: code.toUpperCase() },
    include: { players: true },
  })
  if (!room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  if (room.status !== 'LOBBY') return NextResponse.json({ error: 'Só é possível kickar no lobby' }, { status: 409 })

  const caller = room.players.find((p) => p.id === playerId)
  if (!caller?.isHost) return NextResponse.json({ error: 'Apenas o host pode kickar' }, { status: 403 })

  const target = room.players.find((p) => p.id === targetPlayerId)
  if (!target) return NextResponse.json({ error: 'Jogador não encontrado' }, { status: 404 })
  if (target.isHost) return NextResponse.json({ error: 'Não é possível kickar o host' }, { status: 400 })

  // deleteMany: mesmo motivo do /leave — idempotente contra duplo clique.
  await prisma.player.deleteMany({ where: { id: targetPlayerId } })
  // O host passou a coroa pra essa pessoa e a removeu quase no mesmo toque.
  await ensureHost(room.id)

  try {
    await getRoomChannel(code.toUpperCase()).publish('player:kicked', { playerId: targetPlayerId })
  } catch { /* ignora */ }

  return NextResponse.json({ ok: true })
}
