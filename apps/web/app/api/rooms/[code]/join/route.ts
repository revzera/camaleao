import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { prisma } from '@/lib/db/prisma'
import { getRoomPublicState } from '@/lib/game/rooms'
import { ensureHost } from '@/lib/game/host'
import { setPlayerIdCookie, getPlayerId, issuePlayerToken } from '@/lib/session'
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
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params

  // Limite generoso: várias pessoas legítimas entrando pelo mesmo link
  // costumam estar na mesma rede (mesmo Wi-Fi de casa/evento) = mesmo IP
  // público. O objetivo aqui é barrar um script tentando adivinhar códigos
  // de sala em série, não travar um grupo de amigos entrando junto.
  const limited = rateLimit(req, 'rooms:join', { limit: 60, windowMs: 60_000 })
  if (limited) return limited

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Nick inválido' }, { status: 400 })
  }

  const { nick, face, color = PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)] } = parsed.data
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
      await linkPlayerDevice(existingPlayerId, touchDeviceId(await cookies()))
      return NextResponse.json({ roomCode: code, playerId: existingPlayerId, token: issuePlayerToken(existingPlayerId) })
    }
  }

  // Valida unicidade de cor para novos jogadores
  const takenColors = room.players.map((p) => p.color)
  // Com as 8 cores em uso, repetir é melhor que barrar a 9ª pessoa.
  const someColorIsFree = PLAYER_COLORS.some((c) => !takenColors.includes(c))
  if (someColorIsFree && takenColors.includes(color)) {
    return NextResponse.json({ error: 'Esta cor já está sendo usada por outro jogador' }, { status: 409 })
  }

  const player = await prisma.player.create({
    data: { roomId: room.id, nick, color, face, isHost: false, connected: true },
  })

  // Sala criada pela TV nasce sem host: é de quem entrar primeiro. A trava do
  // ensureHost deixa só um, mesmo com dois celulares entrando juntos.
  const newHostId = room.players.some((p) => p.isHost) ? null : await ensureHost(room.id)

  const cookieStore = await cookies()
  setPlayerIdCookie(cookieStore, player.id)
  await linkPlayerDevice(player.id, touchDeviceId(cookieStore))

  try {
    await getRoomChannel(code).publish('player:joined', {
      playerId: player.id,
      nick,
    })
    if (newHostId) await getRoomChannel(code).publish('host:transferred', { newHostId })
  } catch {
    // Ably não configurado — ignora em dev
  }

  return NextResponse.json(
    { roomCode: code, playerId: player.id, token: issuePlayerToken(player.id) },
    { status: 201 },
  )
}
