import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel } from '@/lib/realtime/server'

const bodySchema = z.object({
  playerId: z.string(),
  connected: z.boolean(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Inválido' }, { status: 400 })

  const { playerId, connected } = parsed.data

  const player = await prisma.player.findFirst({
    where: { id: playerId, room: { code: code.toUpperCase() } },
  })
  if (!player) return NextResponse.json({ error: 'Jogador não encontrado' }, { status: 404 })

  await prisma.player.update({ where: { id: playerId }, data: { connected } })

  if (!connected) {
    try {
      await getRoomChannel(code.toUpperCase()).publish('player:left', { playerId })
    } catch { /* ignora */ }
  }

  return NextResponse.json({ ok: true })
}
