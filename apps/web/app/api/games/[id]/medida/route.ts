import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { getMyMedida, playMedida } from '@/lib/game/engine'
import { CLUE_MAX } from '@/lib/game/modes/na-medida-rules'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const base = z.object({
  /** Em que rodada e régua a pessoa estava (vem no estado público). */
  moment: z.string().min(1).max(20),
})
const bodySchema = z.discriminatedUnion('move', [
  base.extend({ move: z.literal('swap') }),
  base.extend({ move: z.literal('clue'), text: z.string().trim().min(1).max(CLUE_MAX) }),
  base.extend({ move: z.literal('place'), value: z.number().int().min(0).max(100) }),
  base.extend({ move: z.literal('close') }),
  base.extend({ move: z.literal('skip') }),
  base.extend({ move: z.literal('next') }),
])

/** O que só esta pessoa vê: o ponto secreto, se for o Medidor, e o próprio ponteiro. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  try {
    return NextResponse.json(await getMyMedida(gameId, playerId))
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar a régua'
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
    const result = await playMedida(gameId, playerId, parsed.data)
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
