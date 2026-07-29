import { z } from 'zod'

export const createRoomSchema = z.object({
  nick: z.string().min(1).max(32),
})

export const joinRoomSchema = z.object({
  nick: z.string().min(1).max(32),
  code: z.string().length(6).toUpperCase(),
})

export const roomCodeSchema = z.string().length(6).toUpperCase()
