import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel } from '@/lib/realtime/server'
import { modesMeta } from '@/lib/game/modes/meta'

/** `null` desiste do pedido. */
const bodySchema = z.object({ modeId: z.string().refine((id) => modesMeta.some((m) => m.id === id)).nullable() })

/** "Quero esse": a pessoa mostra pro host qual jogo quer. Não troca nada. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const code = (await params).code.toUpperCase()
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Jogo inválido' }, { status: 400 })
  const { modeId } = parsed.data

  const player = await prisma.player.findFirst({ where: { id: playerId, room: { code } }, select: { roomId: true } })
  if (!player) return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 403 })

  // Num UPDATE só: vários pedem ao mesmo tempo, e ler e regravar o config
  // inteiro apagaria o pedido de alguém (ou os ajustes do host).
  const wish = JSON.stringify(modeId ? { [playerId]: modeId } : {})
  const count = await prisma.$executeRaw`
    UPDATE "Room"
    SET config = jsonb_set(
      COALESCE(config, '{}'::jsonb), '{wishes}',
      (COALESCE(config->'wishes', '{}'::jsonb) - ${playerId}::text) || ${wish}::jsonb
    )
    WHERE id = ${player.roomId} AND status = 'LOBBY'`
  if (count === 0) return NextResponse.json({ error: 'Jogo já em andamento' }, { status: 400 })

  try {
    await getRoomChannel(code).publish('lobby:wish', { playerId, modeId })
  } catch { /* Ably indisponível: os outros veem no próximo refetch */ }

  return NextResponse.json({ ok: true })
}
