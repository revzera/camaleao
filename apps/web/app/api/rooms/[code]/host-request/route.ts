import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { HOST_ASK_COOLDOWN_MS } from '@/lib/game/host'
import { getRoomChannel } from '@/lib/realtime/server'

const bodySchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('ask') }),
  z.object({ action: z.literal('cancel') }),
  z.object({ action: z.literal('refuse'), playerId: z.string().min(1).max(60) }),
])

/** "Quero ser o host": pedir, desistir e (pro host) recusar. Aceitar é passar o
 *  host pra quem pediu, em /transfer-host. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const code = (await params).code.toUpperCase()
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Inválido' }, { status: 400 })
  const body = parsed.data

  const player = await prisma.player.findFirst({
    where: { id: playerId, room: { code } },
    select: { roomId: true, room: { select: { hostPlayerId: true, config: true } } },
  })
  if (!player) return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 403 })
  const { roomId, room } = player
  const isHost = room.hostPlayerId === playerId
  const now = Date.now()

  // Cada caso é um UPDATE só, com a condição dentro: vários pedem ao mesmo
  // tempo, e ler e regravar o config inteiro apagaria o pedido de alguém.
  if (body.action === 'ask') {
    if (isHost) return NextResponse.json({ error: 'Você já é o host' }, { status: 409 })
    const count = await prisma.$executeRaw`
      UPDATE "Room"
      SET config = jsonb_set(COALESCE(config, '{}'::jsonb), '{hostAsks}',
        ${JSON.stringify({ [playerId]: now })}::jsonb || COALESCE(config->'hostAsks', '{}'::jsonb))
      WHERE id = ${roomId} AND "hostPlayerId" IS DISTINCT FROM ${playerId}
        AND COALESCE((config->'hostRefusals'->>${playerId}::text)::bigint, 0) <= ${now}
        AND (status = 'LOBBY' OR NOT EXISTS (SELECT 1 FROM "Game" g WHERE g."roomId" = "Room".id AND g."endedAt" IS NULL))`
    if (count === 0) {
      const until = (room.config as { hostRefusals?: Record<string, number> } | null)?.hostRefusals?.[playerId] ?? 0
      return until > now
        ? NextResponse.json({ error: `Calma! Dá pra pedir de novo em ${Math.ceil((until - now) / 1000)}s` }, { status: 429 })
        : NextResponse.json({ error: 'Agora não dá pra pedir' }, { status: 409 })
    }
  } else if (body.action === 'cancel') {
    await prisma.$executeRaw`
      UPDATE "Room" SET config = config #- ARRAY['hostAsks', ${playerId}::text] WHERE id = ${roomId} AND config IS NOT NULL`
  } else {
    if (!isHost) return NextResponse.json({ error: 'Só o host responde o pedido' }, { status: 403 })
    const count = await prisma.$executeRaw`
      UPDATE "Room"
      SET config = jsonb_set(config #- ARRAY['hostAsks', ${body.playerId}::text], '{hostRefusals}',
        COALESCE(config->'hostRefusals', '{}'::jsonb) || ${JSON.stringify({ [body.playerId]: now + HOST_ASK_COOLDOWN_MS })}::jsonb)
      WHERE id = ${roomId} AND "hostPlayerId" = ${playerId}
        AND jsonb_exists(config->'hostAsks', ${body.playerId}::text)`
    // Segundo toque, ou a pessoa desistiu antes: não há o que recusar.
    if (count === 0) return NextResponse.json({ ok: true })
  }

  try {
    if (body.action === 'refuse') await getRoomChannel(code).publish('host:refused', { playerId: body.playerId })
    else await getRoomChannel(code).publish('host:asked', { playerId })
  } catch { /* Ably indisponível: aparece no próximo refetch */ }

  return NextResponse.json({ ok: true })
}
