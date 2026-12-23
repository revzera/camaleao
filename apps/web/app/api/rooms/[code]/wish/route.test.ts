import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { getRoomPublicState } from '@/lib/game/rooms'
import { POST as saveConfig } from '../lobby-config/route'
import { POST } from './route'

const params = (code: string) => ({ params: Promise.resolve({ code }) })
const call = (code: string, body: unknown) => POST(jsonRequest(`http://localhost/api/rooms/${code}/wish`, body), params(code))
const wishes = async (code: string) => (await getRoomPublicState(code))!.config!.wishes

describe('POST /api/rooms/[code]/wish', () => {
  const roomIds: string[] = []
  afterEach(async () => {
    for (const id of roomIds.splice(0)) await cleanupTestRoom(id)
  })

  it('guarda, troca e tira o pedido de cada um, e a sala toda vê', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Léo'])
    roomIds.push(room.id)
    setSessionPlayer(players[1].id)
    expect((await call(room.code, { modeId: 'who-am-i' })).status).toBe(200)
    expect((await call(room.code, { modeId: 'amigo-da-onca' })).status).toBe(200)
    setSessionPlayer(players[2].id)
    expect((await call(room.code, { modeId: 'who-am-i' })).status).toBe(200)
    expect(await wishes(room.code)).toEqual({ [players[1].id]: 'amigo-da-onca', [players[2].id]: 'who-am-i' })
    expect((await call(room.code, { modeId: null })).status).toBe(200)
    expect(await wishes(room.code)).toEqual({ [players[1].id]: 'amigo-da-onca' })
  })

  it('o host mexer nos ajustes não apaga os pedidos, nem o contrário', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomIds.push(room.id)
    setSessionPlayer(players[1].id)
    await call(room.code, { modeId: 'who-am-i' })
    setSessionPlayer(players[0].id)
    await saveConfig(jsonRequest('http://localhost/x', { modeId: 'word-hint', rounds: 4 }), params(room.code))
    setSessionPlayer(players[1].id)
    await call(room.code, { modeId: 'top10-duvido' })
    const config = (await prisma.room.findUniqueOrThrow({ where: { id: room.id } })).config
    expect(config).toMatchObject({ rounds: 4, wishes: { [players[1].id]: 'top10-duvido' } })
  })

  it('os ajustes do Amigo da Onça voltam quando a pessoa recarrega', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomIds.push(room.id)
    setSessionPlayer(players[0].id)
    await saveConfig(jsonRequest('http://localhost/x', { modeId: 'amigo-da-onca', oncaGoal: 7, oncaAdult: true, oncaReaderId: players[1].id }), params(room.code))
    expect((await getRoomPublicState(room.code))!.config).toMatchObject({ oncaGoal: 7, oncaAdult: true, oncaReaderId: players[1].id })
  })

  it('jogo que não existe: 400; sem sessão: 401; de outra sala: 403; partida rolando: 400', async () => {
    const a = await createTestRoom(['Ana', 'Bia'])
    const b = await createTestRoom(['Caio'])
    roomIds.push(a.room.id, b.room.id)
    setSessionPlayer(a.players[1].id)
    expect((await call(a.room.code, { modeId: 'xadrez' })).status).toBe(400)
    setSessionPlayer(null)
    expect((await call(a.room.code, { modeId: 'who-am-i' })).status).toBe(401)
    setSessionPlayer(b.players[0].id)
    expect((await call(a.room.code, { modeId: 'who-am-i' })).status).toBe(403)
    await prisma.room.update({ where: { id: a.room.id }, data: { status: 'IN_GAME' } })
    setSessionPlayer(a.players[1].id)
    expect((await call(a.room.code, { modeId: 'who-am-i' })).status).toBe(400)
  })
})
