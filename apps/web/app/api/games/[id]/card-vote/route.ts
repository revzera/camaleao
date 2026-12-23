import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { getMyCard, submitCardVote } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const bodySchema = z.object({
  targetId: z.string().min(1).max(60),
  /** Votação que a pessoa estava vendo (vem no estado público). */
  ballot: z.string().min(1).max(12),
})

/** O que só este jogador vê: o próprio voto e, se for o leitor, a carta. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  try {
    return NextResponse.json(await getMyCard(gameId, playerId))
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar a carta'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Voto inválido' }, { status: 400 })

  try {
    const result = await submitCardVote(gameId, playerId, parsed.data.targetId, parsed.data.ballot)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    if (game) {
      try {
        // Nunca em quem foi o voto: o canal é público.
        if (result.phaseChanged) {
          await getRoomChannel(game.room.code).publish('phase:changed', { gameId, phase: result.phaseChanged })
        } else {
          await getRoomChannel(game.room.code).publish('vote:cast', { gameId })
        }
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao votar'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
