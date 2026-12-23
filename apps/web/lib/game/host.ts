import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@/lib/db/generated/client'

/** Depois de um "agora não", quanto a pessoa espera pra pedir de novo. */
export const HOST_ASK_COOLDOWN_MS = 30_000

type MoveResult = 'ok' | 'not-host' | 'gone' | 'playing'

// Toda troca de host trava a Room antes de olhar quem manda. Sem isso, dois
// toques ao mesmo tempo deixavam a sala com dois hosts.
async function lockRoom(tx: Prisma.TransactionClient, roomId: string) {
  await tx.$queryRaw`SELECT id FROM "Room" WHERE id = ${roomId} FOR UPDATE`
  return tx.room.findUnique({
    where: { id: roomId },
    select: { status: true, hostPlayerId: true, players: { orderBy: { joinedAt: 'asc' }, select: { id: true, connected: true } } },
  })
}

async function crown(tx: Prisma.TransactionClient, roomId: string, playerId: string) {
  await tx.player.updateMany({ where: { roomId, isHost: true, id: { not: playerId } }, data: { isHost: false } })
  await tx.player.update({ where: { id: playerId }, data: { isHost: true } })
  // O rascunho secreto do host antigo não passa pro novo, e os pedidos caducam.
  await tx.$executeRaw`
    UPDATE "Room"
    SET "hostPlayerId" = ${playerId},
        config = COALESCE(config, '{}'::jsonb) - 'customFieldValues' - 'hostAsks' - 'hostRefusals'
    WHERE id = ${roomId}`
}

/** Passa o host de `from` pra `to`, só se `from` ainda for o host. */
export function moveHost(roomId: string, from: string | null, to: string, { lobbyOnly = false } = {}): Promise<MoveResult> {
  return prisma.$transaction(async (tx) => {
    const room = await lockRoom(tx, roomId)
    if (!room || room.hostPlayerId !== from) return 'not-host'
    if (!room.players.some((p) => p.id === to)) return 'gone'
    if (lobbyOnly && room.status !== 'LOBBY' && await tx.game.findFirst({ where: { roomId, endedAt: null }, select: { id: true } })) return 'playing'
    if (from !== to) await crown(tx, roomId, to)
    return 'ok'
  }, { timeout: 15_000 })
}

/** Garante que a sala tem um host, sem contar com `leavingId`. Devolve o novo,
 *  ou null se não precisou trocar (ou se não sobrou ninguém). */
export function ensureHost(roomId: string, leavingId?: string): Promise<string | null> {
  return prisma.$transaction(async (tx) => {
    const room = await lockRoom(tx, roomId)
    const staying = room?.players.filter((p) => p.id !== leavingId) ?? []
    if (!room || staying.some((p) => p.id === room.hostPlayerId)) return null
    const next = staying.find((p) => p.connected) ?? staying[0]
    if (!next) return null
    await crown(tx, roomId, next.id)
    return next.id
  }, { timeout: 15_000 })
}
