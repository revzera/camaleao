import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { getMyStop, playStop } from '@/lib/game/engine'
import { STOP_ANSWER_MAX, STOP_MAX_THEMES } from '@/lib/game/modes/stop-rules'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const base = z.object({
  /** Em que tela a pessoa estava (vem no estado público). */
  moment: z.string().min(1).max(20),
})
const answers = z.array(z.string().max(STOP_ANSWER_MAX)).max(STOP_MAX_THEMES)
const bodySchema = z.discriminatedUnion('move', [
  base.extend({ move: z.literal('fill'), answers }),
  base.extend({ move: z.literal('hand'), answers }),
  base.extend({ move: z.literal('stop'), answers }),
  base.extend({ move: z.literal('strike'), target: z.string().min(1).max(60), on: z.boolean() }),
  base.extend({ move: z.literal('draw') }),
  base.extend({ move: z.literal('nextTheme') }),
  base.extend({ move: z.literal('next') }),
])

/** O que só esta pessoa vê: as respostas dela na rodada. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  try {
    return NextResponse.json(await getMyStop(gameId, playerId))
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
    const result = await playStop(gameId, playerId, parsed.data)
    if (result.quiet) return NextResponse.json(result)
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
    // Regra do jogo é Error puro. O resto (banco, rede) é falha nossa, e o celular deve tentar de novo.
    const refused = err instanceof Error && err.constructor === Error
    if (!refused) console.error('[stop] falha na jogada', err)
    return NextResponse.json({ error: refused ? msg : 'Não deu certo. Tente de novo.' }, { status: refused ? 400 : 500 })
  }
}
