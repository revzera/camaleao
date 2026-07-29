import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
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

  // Exige sessão válida (qualquer jogador autenticado da sala), mas
  // DELIBERADAMENTE não exige que seja o próprio playerId: cada cliente
  // relata pro servidor a presença dos OUTROS jogadores que observa via
  // Ably Presence (ver lib/realtime/client.ts, markPresence chamado a
  // partir dos eventos 'enter'/'leave' de outros membros) — é assim que o
  // roster do Postgres fica sincronizado sem cada jogador ter que reportar
  // a própria conexão o tempo todo. Por isso este `connected` no Postgres é
  // só um espelho best-effort, nunca a fonte de verdade — ações sensíveis
  // (ex: /transfer-host) devem verificar a presença real no Ably, não
  // confiar neste campo (um jogador malicioso pode reportar qualquer outro
  // como desconectado através desta rota).
  const sessionPlayerId = await getPlayerId()
  if (!sessionPlayerId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  // O relator precisa ser membro DESTA sala (não só ter uma sessão válida
  // em qualquer outra) — senão qualquer sessão logada em outra sala
  // conseguiria injetar presença aqui.
  const requester = await prisma.player.findFirst({
    where: { id: sessionPlayerId, room: { code: code.toUpperCase() } },
  })
  if (!requester) return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 403 })

  const player = await prisma.player.findFirst({
    where: { id: playerId, room: { code: code.toUpperCase() } },
  })
  if (!player) return NextResponse.json({ error: 'Jogador não encontrado' }, { status: 404 })

  await prisma.player.update({ where: { id: playerId }, data: { connected } })

  try {
    const ch = getRoomChannel(code.toUpperCase())
    if (!connected) {
      await ch.publish('player:left', { playerId })
    } else {
      await ch.publish('player:joined', { playerId })
    }
  } catch { /* ignora */ }

  return NextResponse.json({ ok: true })
}
