import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { submitVote } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'
import { rateLimit } from '@/lib/rate-limit'

const bodySchema = z.object({ targetId: z.string().min(1) })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  // Por playerId, não IP: um voto só precisa de uma tentativa por rodada;
  // um jogador martelando o endpoint é o único caso que este limite existe
  // pra pegar, sem punir outros jogadores atrás do mesmo NAT/rede.
  const limited = rateLimit(req, 'games:vote', { limit: 20, windowMs: 60_000, identity: playerId })
  if (limited) return limited

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })

  try {
    const { phaseChanged } = await submitVote(gameId, playerId, parsed.data.targetId)

    const game = await prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } })
    const roomCode = game?.room?.code
    if (roomCode) {
      try {
        if (phaseChanged) {
          await getRoomChannel(roomCode).publish('phase:changed', { phase: phaseChanged, gameId })
        } else {
          await getRoomChannel(roomCode).publish('vote:cast', { gameId })
        }
      } catch { /* Ably indisponível */ }
    }

    return NextResponse.json({ ok: true, phaseChanged })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao votar'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
