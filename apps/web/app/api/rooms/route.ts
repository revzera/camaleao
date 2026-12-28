import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { prisma } from '@/lib/db/prisma'
import { generateUniqueRoomCode } from '@/lib/game/rooms'
import { setPlayerIdCookie, issuePlayerToken } from '@/lib/session'
import { touchDeviceId } from '@/lib/device'
import { linkPlayerDevice } from '@/lib/game/content/seen'
import { getRoomChannel } from '@/lib/realtime/server'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'
import { isFace } from '@/lib/game/content/player-faces'
import { rateLimit } from '@/lib/rate-limit'

const bodySchema = z.object({
  nick: z.string().min(1).max(32).trim(),
  color: z.string().refine((c) => PLAYER_COLORS.includes(c), { message: 'Cor inválida' }).optional(),
  // Aba aberta antes da troca dos avatares ainda manda um rosto antigo: entra com o do nome.
  face: z.string().max(40).optional().transform((f) => (isFace(f) ? f : undefined)),
  sessionMode: z.enum(['local', 'online']).default('local'),
})

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 'rooms:create', { limit: 10, windowMs: 60_000 })
  if (limited) return limited

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Nick inválido' }, { status: 400 })
  }

  const { nick, face, color = PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)], sessionMode } = parsed.data

  const code = await generateUniqueRoomCode()

  const room = await prisma.room.create({
    data: { code, status: 'LOBBY', sessionMode },
  })

  const player = await prisma.player.create({
    data: { roomId: room.id, nick, color, face, isHost: true, connected: true },
  })

  await prisma.room.update({
    where: { id: room.id },
    data: { hostPlayerId: player.id },
  })

  const cookieStore = await cookies()
  setPlayerIdCookie(cookieStore, player.id)
  await linkPlayerDevice(player.id, touchDeviceId(cookieStore))

  try {
    await getRoomChannel(code).publish('player:joined', {
      playerId: player.id,
      nick,
    })
  } catch {
    // Ably não configurado — ignora em dev
  }

  // `token` é o mesmo valor assinado da cookie — web ignora o campo (usa a
  // cookie httpOnly), apps nativos (sem cookie jar automático) guardam isso
  // localmente e mandam como `Authorization: Bearer` nas próximas chamadas.
  // Ver packages/api-contract e lib/session.ts.
  return NextResponse.json(
    { roomCode: code, playerId: player.id, token: issuePlayerToken(player.id) },
    { status: 201 },
  )
}
