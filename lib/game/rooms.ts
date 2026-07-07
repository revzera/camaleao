import { prisma } from '@/lib/db/prisma'
import { getRoomStats } from './engine'

// Exclui caracteres ambíguos (0/O, 1/I/L)
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

export function generateRoomCode(): string {
  return Array.from(
    { length: CODE_LENGTH },
    () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
  ).join('')
}

export async function generateUniqueRoomCode(maxAttempts = 10): Promise<string> {
  for (let i = 0; i < maxAttempts; i++) {
    const code = generateRoomCode()
    const existing = await prisma.room.findUnique({ where: { code } })
    if (!existing) return code
  }
  throw new Error('Não foi possível gerar um código único de sala')
}

export async function getRoomPublicState(code: string) {
  const room = await prisma.room.findUnique({
    where: { code: code.toUpperCase() },
    select: {
      id: true,
      code: true,
      status: true,
      modeId: true,
      config: true,
      hostPlayerId: true,
      sessionMode: true,
      players: {
        select: {
          id: true,
          nick: true,
          color: true,
          isHost: true,
          connected: true,
          joinedAt: true,
        },
        orderBy: { joinedAt: 'asc' },
      },
    },
  })
  if (!room) return null

  const stats = await getRoomStats(room.id)
  return { ...room, stats }
}
