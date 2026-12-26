import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { getMyFiada, playFiada } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const base = z.object({
  /** Em que palavra e etapa a pessoa estava (vem no estado público). */
  moment: z.string().min(1).max(30),
})
const bodySchema = z.discriminatedUnion('move', [
  // O limite de verdade é do modo, depois de limpar os espaços.
  base.extend({ move: z.literal('write'), text: z.string().min(1).max(300) }),
  base.extend({ move: z.literal('vote'), option: z.number().int().min(1).max(13) }),
  base.extend({ move: z.literal('close') }),
  base.extend({ move: z.literal('next') }),
])

/** O que só esta pessoa vê: o texto dela, qual opção é a dela e o próprio voto. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  try {
    return NextResponse.json(await getMyFiada(gameId, playerId))
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao buscar sua definição'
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
    const result = await playFiada(gameId, playerId, parsed.data)
    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { phase: true, room: { select: { code: true } } } })
    if (game) {
      try {
        // Só avisa que mudou: o canal é público, e nenhum texto passa por ele.
        await getRoomChannel(game.room.code).publish('phase:changed', { gameId, phase: result.phaseChanged ?? game.phase })
      } catch { /* Ably indisponível */ }
    }
    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro na jogada'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
