import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel } from '@/lib/realtime/server'
import { PLAYER_FACES } from '@/lib/game/content/player-faces'

const bodySchema = z.object({ face: z.string().refine((f) => PLAYER_FACES.includes(f)) })

/** Troca o próprio rosto. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const code = (await params).code.toUpperCase()
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Rosto inválido' }, { status: 400 })

  const { count } = await prisma.player.updateMany({
    where: { id: playerId, room: { code } },
    data: { face: parsed.data.face },
  })
  if (count === 0) return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 403 })

  try {
    await getRoomChannel(code).publish('player:updated', { playerId })
  } catch { /* Ably indisponível: os outros veem no próximo refresh */ }

  return NextResponse.json({ ok: true })
}
