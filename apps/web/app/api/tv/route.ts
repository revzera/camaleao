import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/db/prisma'
import { generateUniqueRoomCode } from '@/lib/game/rooms'
import { deleteAbandonedTvRooms, getTvRoomId, loadTvState, markTv, setTvCookie, TV_COOKIE } from '@/lib/game/tv'
import { rateLimit } from '@/lib/rate-limit'

const NO_ROOM = () => NextResponse.json({ error: 'Esta TV não está em nenhuma sala' }, { status: 404 })

/** O que está na TV agora. Consultar também diz que ela continua ligada. */
export async function GET() {
  const roomId = await getTvRoomId()
  if (!roomId) return NO_ROOM()
  await markTv(roomId, true)
  const state = await loadTvState(roomId)
  return state ? NextResponse.json(state) : NO_ROOM()
}

/** Cria a sala da TV: presencial, sem jogador e sem host. Quem entrar primeiro manda. */
export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 'tv:create', { limit: 6, windowMs: 60_000 })
  if (limited) return limited

  // Toque duplo, ou a TV voltou pro início: a sala vazia dela ainda serve.
  let roomId = await getTvRoomId()
  const current = roomId && await prisma.room.findUnique({ where: { id: roomId }, select: { status: true, _count: { select: { players: true } } } })
  if (!current || current.status !== 'LOBBY' || current._count.players > 0) {
    await deleteAbandonedTvRooms().catch((err) => console.error('[tv] falha ao limpar salas', err))
    const room = await prisma.room.create({
      data: { code: await generateUniqueRoomCode(), status: 'LOBBY', sessionMode: 'local', config: { tv: true, tvSeenAt: Date.now() } },
    })
    roomId = room.id
  }
  await setTvCookie(roomId!)
  return NextResponse.json(await loadTvState(roomId!), { status: 201 })
}

/** "Sair" na TV. A sala continua, só com os celulares. */
export async function DELETE() {
  const roomId = await getTvRoomId()
  ;(await cookies()).delete(TV_COOKIE)
  if (roomId) await markTv(roomId, false)
  return NextResponse.json({ ok: true })
}
