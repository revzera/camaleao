import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { submitCharacterGuess } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import { prisma } from '@/lib/db/prisma'

const bodySchema = z.object({ guess: z.string().min(1).max(60).trim() })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Palpite inválido' }, { status: 400 })

  try {
    const result = await submitCharacterGuess(gameId, playerId, parsed.data.guess)

    // Publica toda tentativa (certa ou errada) pra sala inteira ver — o
    // objetivo é social: sem isso, alguém poderia ficar chutando às
    // escondidas até acertar de sorte, sem o grupo perceber.
    if (!result.alreadySolved) {
      const [game, player] = await Promise.all([
        prisma.game.findUnique({ where: { id: gameId }, select: { room: { select: { code: true } } } }),
        prisma.player.findUnique({ where: { id: playerId }, select: { nick: true, color: true } }),
      ])
      const roomCode = game?.room?.code
      if (roomCode && player) {
        try {
          await getRoomChannel(roomCode).publish('guess:attempt', {
            gameId,
            playerId,
            nick: player.nick,
            color: player.color,
            correct: result.correct,
          })
          // Todo mundo acertou o próprio personagem: o jogo encerrou sozinho
          // (ver submitCharacterGuess) — avisa a sala pra ir direto pro gabarito.
          if (result.phaseChanged) {
            await getRoomChannel(roomCode).publish('phase:changed', { phase: result.phaseChanged, gameId })
          }
        } catch { /* Ably indisponível */ }
      }
    }

    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao registrar palpite'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
