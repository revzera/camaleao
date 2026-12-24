import { cookies } from 'next/headers'
import { prisma } from '@/lib/db/prisma'
import { getPublicGameState } from '@/lib/game/engine'
import { getRoomPublicState } from '@/lib/game/rooms'
import { getRoomChannel } from '@/lib/realtime/server'
import { signValue, verifyValue } from '@/lib/session'
import { tvStatus } from './tv-status'

// A TV tem cookie próprio, assinado com outro propósito: não vale como jogador
// em rota nenhuma, e a sessão de um jogador não vale como TV.
export const TV_COOKIE = 'camaleao-tv'
const PURPOSE = 'tv:'
const COOKIE_MAX_AGE = 60 * 60 * 24
/** Não regrava o "estou aqui" a cada consulta: basta de vez em quando. */
const HEARTBEAT_EVERY_MS = 3_000

const HOUR = 3_600_000
const EMPTY_ROOM_MS = 6 * HOUR
const OLD_ROOM_MS = 7 * 24 * HOUR

export async function getTvRoomId(): Promise<string | null> {
  const value = (await cookies()).get(TV_COOKIE)?.value
  return value ? verifyValue(value, PURPOSE) : null
}

export async function setTvCookie(roomId: string) {
  (await cookies()).set(TV_COOKIE, signValue(roomId, PURPOSE), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
}

/** Tudo que a TV pode ver: o estado que a sala inteira já recebe, e só ele. */
export async function loadTvState(roomId: string) {
  const found = await prisma.room.findUnique({ where: { id: roomId }, select: { code: true, status: true } })
  if (!found) return null
  const [room, latest] = await Promise.all([
    getRoomPublicState(found.code),
    // A última partida, mesmo encerrada: o resultado fica na TV até o host voltar pro lobby.
    found.status === 'IN_GAME'
      ? prisma.game.findFirst({ where: { roomId }, orderBy: { startedAt: 'desc' }, select: { id: true } })
      : null,
  ])
  if (!room) return null
  const game = latest ? await getPublicGameState(latest.id) : null
  return { room, game, serverNow: Date.now() }
}
export type TvState = NonNullable<Awaited<ReturnType<typeof loadTvState>>>

/** Marca a TV como ligada (ou desligada) e avisa os celulares só quando muda. */
export async function markTv(roomId: string, on: boolean) {
  const room = await prisma.room.findUnique({ where: { id: roomId }, select: { code: true, config: true } })
  const before = tvStatus(room?.config)
  if (!room || before === null) return
  const now = Date.now()
  const seenAt = (room.config as { tvSeenAt?: number }).tvSeenAt ?? 0
  if (on && now - seenAt < HEARTBEAT_EVERY_MS) return
  await prisma.$executeRaw`
    UPDATE "Room" SET config = config || ${JSON.stringify({ tvSeenAt: on ? now : 0 })}::jsonb WHERE id = ${roomId}`
  if ((before === 'on') === on) return
  try {
    await getRoomChannel(room.code).publish('tv:changed', { on })
  } catch { /* Ably indisponível: os celulares descobrem na próxima consulta */ }
}

/** Não há cron: cada sala nova de TV varre as abandonadas. */
export async function deleteAbandonedTvRooms(now = Date.now()) {
  await prisma.$executeRaw`
    DELETE FROM "Room" r
    WHERE r.config @> '{"tv": true}'::jsonb
      AND COALESCE((r.config->>'tvSeenAt')::bigint, 0) < ${BigInt(now - EMPTY_ROOM_MS)}
      AND r."createdAt" < ${new Date(now - EMPTY_ROOM_MS)}
      AND (r."createdAt" < ${new Date(now - OLD_ROOM_MS)} AND COALESCE((r.config->>'tvSeenAt')::bigint, 0) < ${BigInt(now - OLD_ROOM_MS)}
           OR NOT EXISTS (SELECT 1 FROM "Player" p WHERE p."roomId" = r.id))`
}
