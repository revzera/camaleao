import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { generateRoomCode, generateUniqueRoomCode, getRoomPublicState } from './rooms'
import { createTestRoom, cleanupTestRoom } from './testing/db-helpers'

describe('generateRoomCode', () => {
  it('gera código de 6 caracteres, só com o alfabeto sem ambiguidade', () => {
    for (let i = 0; i < 30; i++) {
      const code = generateRoomCode()
      expect(code).toHaveLength(6)
      expect(code).toMatch(/^[A-HJ-NP-Z2-9]+$/) // sem 0/O/1/I/L
    }
  })
})

describe('generateUniqueRoomCode', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('nunca repete um código já existente no banco', async () => {
    const { room } = await createTestRoom(['Ana'])
    roomId = room.id

    for (let i = 0; i < 5; i++) {
      const code = await generateUniqueRoomCode()
      expect(code).not.toBe(room.code)
    }
  })
})

describe('getRoomPublicState', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('retorna null pra código inexistente', async () => {
    const state = await getRoomPublicState('XXXXXX')
    expect(state).toBeNull()
  })

  it('esconde customFieldValues de quem não é o host', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.room.update({
      where: { id: room.id },
      data: { config: { modeId: 'word-hint', customFieldValues: { customWord: 'segredo do host' } } },
    })

    const hostView = await getRoomPublicState(room.code, players[0].id)
    expect((hostView?.config as Record<string, unknown> | null)?.customFieldValues).toBeDefined()

    const guestView = await getRoomPublicState(room.code, players[1].id)
    expect((guestView?.config as Record<string, unknown> | null)?.customFieldValues).toBeUndefined()

    const anonymousView = await getRoomPublicState(room.code, null)
    expect((anonymousView?.config as Record<string, unknown> | null)?.customFieldValues).toBeUndefined()
  })

  it('inclui a lista de jogadores, sem varrer o histórico da noite', async () => {
    const { room } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const state = await getRoomPublicState(room.code)
    expect(state?.players).toHaveLength(3)
    expect(state).not.toHaveProperty('stats')
  })
})
