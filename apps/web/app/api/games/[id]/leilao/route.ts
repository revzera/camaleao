import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { getMyLeilao, playLeilao } from '@/lib/game/engine'
import { LEILAO_MAX_BID } from '@/lib/game/modes/quem-da-menos-rules'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const base = z.object({
  /** Em que tela a pessoa estava (vem no estado público). */
  moment: z.string().min(1).max(30),
})
const side = z.union([z.literal(0), z.literal(1)])
const bodySchema = z.discriminatedUnion('move', [
  base.extend({ move: z.literal('shuffle') }),
  base.extend({ move: z.literal('pivot') }),
  base.extend({ move: z.literal('swap'), to: side }),
  base.extend({ move: z.literal('begin') }),
  base.extend({ move: z.literal('bid'), n: z.number().int().min(1).max(LEILAO_MAX_BID) }),
  base.extend({ move: z.literal('doubt') }),
  base.extend({ move: z.literal('hit') }),
  base.extend({ move: z.literal('miss') }),
  base.extend({ move: z.literal('fix'), won: side }),
  base.extend({ move: z.literal('next') }),
])

/** O que só esta pessoa vê: a lista de palavras, se ela não for pivô. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  try {
    return NextResponse.json(await getMyLeilao(gameId, playerId))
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
    const result = await playLeilao(gameId, playerId, parsed.data)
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
    if (!refused) console.error('[leilao] falha na jogada', err)
    return NextResponse.json({ error: refused ? msg : 'Não deu certo. Tente de novo.' }, { status: refused ? 400 : 500 })
  }
}
