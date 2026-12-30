import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { getMyRank, playRank } from '@/lib/game/engine'
import { RANK_SIZE, RANK_TEXT_MAX } from '@/lib/game/modes/ranking-maluco-rules'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const base = z.object({
  /** Em que rodada a pessoa estava (vem no estado público). */
  moment: z.string().min(1).max(20),
})
const bodySchema = z.discriminatedUnion('move', [
  base.extend({ move: z.literal('write'), text: z.string().trim().min(1).max(RANK_TEXT_MAX) }),
  base.extend({ move: z.literal('order'), order: z.array(z.number().int().min(0).max(RANK_SIZE - 1)).length(RANK_SIZE) }),
  base.extend({ move: z.literal('closeWriting') }),
  base.extend({ move: z.literal('close') }),
  base.extend({ move: z.literal('skip') }),
  base.extend({ move: z.literal('next') }),
])

/** O que só esta pessoa vê: o que ela escreveu e a ordem que mandou. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  try {
    return NextResponse.json(await getMyRank(gameId, playerId))
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar a rodada'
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
    const result = await playRank(gameId, playerId, parsed.data)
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
