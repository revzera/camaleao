import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { PAWN_IDS } from '@/lib/game/content/pistas-pawns'
import { getMyPistas, playPistas } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const base = z.object({
  /** Em que carta e pista a pessoa estava (vem no estado público). */
  moment: z.string().min(1).max(20),
})
const bodySchema = z.discriminatedUnion('move', [
  base.extend({ move: z.literal('pick'), spot: z.number().int().min(0).max(9) }),
  base.extend({ move: z.literal('guess'), text: z.string().trim().min(1).max(80).nullable(), nth: z.number().int().min(0).max(9) }),
  base.extend({ move: z.literal('mark'), targetId: z.string().max(60).nullable() }),
  base.extend({ move: z.literal('undo') }),
  base.extend({ move: z.literal('contest') }),
  base.extend({ move: z.literal('vote'), ok: z.boolean() }),
  base.extend({
    move: z.literal('power'),
    power: z.enum(['trocar', 'extra', 'secreta', 'congela', 'dobro']),
    targetId: z.string().max(60).nullable().optional(),
  }),
  base.extend({ move: z.literal('skip'), targetId: z.string().max(60) }),
  base.extend({ move: z.literal('giveUp') }),
  base.extend({ move: z.literal('next') }),
  base.extend({ move: z.literal('pawn'), pawn: z.enum(PAWN_IDS) }),
])

/** O que só esta pessoa vê: a mão, as pistas espiadas e, no mediador, a resposta. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  try {
    return NextResponse.json(await getMyPistas(gameId, playerId))
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar suas cartas'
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

  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Jogada inválida' }, { status: 400 })

  try {
    const result = await playPistas(gameId, playerId, parsed.data)
    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { phase: true, room: { select: { code: true } } } })
    if (game) {
      try {
        // Só avisa que mudou: o canal é público, e cada um busca o que pode ver.
        await getRoomChannel(game.room.code).publish('phase:changed', { gameId, phase: result.phaseChanged ?? game.phase })
      } catch { /* Ably indisponível */ }
    }
    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro na jogada'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
