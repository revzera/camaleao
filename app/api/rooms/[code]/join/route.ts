import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { prisma } from '@/lib/db/prisma'
import { getRoomPublicState } from '@/lib/game/rooms'
import { setPlayerIdCookie, getPlayerId } from '@/lib/session'
import { getRoomChannel } from '@/lib/realtime/server'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'

const bodySchema = z.object({
  nick: z.string().min(1).max(32).trim(),
  color: z.string().refine((c) => PLAYER_COLORS.includes(c), { message: 'Cor inválida' }).optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Nick inválido' }, { status: 400 })
  }

  const { nick, color = PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)] } = parsed.data
  const room = await getRoomPublicState(code)

  if (!room) {
    return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  }

  if (room.status !== 'LOBBY') {
    return NextResponse.json({ error: 'A partida já começou' }, { status: 409 })
  }

  // Se já tem sessão ativa nesta sala, reutiliza o player (mantém cor existente)
  const existingPlayerId = await getPlayerId()
  if (existingPlayerId) {
    const existingPlayer = room.players.find((p) => p.id === existingPlayerId)
    if (existingPlayer) {
      await prisma.player.update({
        where: { id: existingPlayerId },
        data: { connected: true },
      })
      return NextResponse.json({ roomCode: code, playerId: existingPlayerId })
    }
  }

  // Valida unicidade de cor para novos jogadores
  const takenColors = room.players.map((p) => p.color)
  if (takenColors.includes(color)) {
    return NextResponse.json({ error: 'Esta cor já está sendo usada por outro jogador' }, { status: 409 })
  }

  const player = await prisma.player.create({
    data: { roomId: room.id, nick, color, isHost: false, connected: true },
  })

  const cookieStore = await cookies()
  setPlayerIdCookie(cookieStore, player.id)

  try {
    await getRoomChannel(code).publish('player:joined', {
      playerId: player.id,
      nick,
    })
  } catch {
    // Ably não configurado — ignora em dev
  }

  return NextResponse.json({ roomCode: code, playerId: player.id }, { status: 201 })
}
