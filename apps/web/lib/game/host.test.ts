import { describe, it, expect, vi, afterEach } from 'vitest'
const { publish } = vi.hoisted(() => ({ publish: vi.fn() }))
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
vi.mock('@/lib/realtime/server', () => ({ getRoomChannel: () => ({ publish }), isPresentInAbly: vi.fn().mockResolvedValue(true) }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { getRoomPublicState } from '@/lib/game/rooms'
import { moveHost, ensureHost } from './host'
import { POST as transfer } from '@/app/api/rooms/[code]/transfer-host/route'
import { POST as request } from '@/app/api/rooms/[code]/host-request/route'
import { POST as leave } from '@/app/api/rooms/[code]/leave/route'

const ctx = (code: string) => ({ params: Promise.resolve({ code }) })
const pass = (code: string, toPlayerId: string) => transfer(jsonRequest('http://localhost/x', { toPlayerId }), ctx(code))
const ask = (code: string, body: unknown) => request(jsonRequest('http://localhost/x', body), ctx(code))
const asks = async (code: string) => Object.keys(((await getRoomPublicState(code))!.config?.hostAsks as object) ?? {})

/** O invariante: exatamente um host, e é o mesmo nos dois lugares. */
async function theHost(roomId: string) {
  const room = await prisma.room.findUniqueOrThrow({ where: { id: roomId }, include: { players: true } })
  const hosts = room.players.filter((p) => p.isHost)
  expect(hosts).toHaveLength(1)
  expect(room.hostPlayerId).toBe(hosts[0].id)
  return hosts[0].id
}

describe('trocar o host', () => {
  const roomIds: string[] = []
  async function newRoom(...nicks: string[]) {
    const made = await createTestRoom(nicks)
    roomIds.push(made.room.id)
    return { id: made.room.id, code: made.room.code, ids: made.players.map((p) => p.id) }
  }
  afterEach(async () => {
    publish.mockClear()
    for (const id of roomIds.splice(0)) await cleanupTestRoom(id)
  })

  it('o host passa a coroa, a sala é avisada e o rascunho secreto não vai junto', async () => {
    const { id, code, ids } = await newRoom('Ana', 'Bia', 'Léo')
    await prisma.room.update({ where: { id }, data: { config: { rounds: 4, customFieldValues: { customWord: 'segredo' }, hostAsks: { [ids[2]]: 1 } } } })
    setSessionPlayer(ids[0])
    expect((await pass(code, ids[1])).status).toBe(200)
    expect(await theHost(id)).toBe(ids[1])
    expect(publish).toHaveBeenCalledWith('host:transferred', { newHostId: ids[1] })
    const config = (await getRoomPublicState(code, ids[1]))!.config!
    expect(config).toEqual({ rounds: 4 })
  })

  it('quem não é host não passa; pra quem não está na sala também não', async () => {
    const { id, code, ids } = await newRoom('Ana', 'Bia', 'Léo')
    const other = await newRoom('Caio')
    setSessionPlayer(ids[1])
    expect((await pass(code, ids[1])).status).toBe(403)
    expect((await pass(code, ids[2])).status).toBe(403)
    setSessionPlayer(other.ids[0])
    expect((await pass(code, ids[1])).status).toBe(403)
    setSessionPlayer(ids[0])
    expect((await pass(code, other.ids[0])).status).toBe(404)
    setSessionPlayer(null)
    expect((await pass(code, ids[1])).status).toBe(401)
    expect(await theHost(id)).toBe(ids[0])
  })

  it('com a partida rolando não passa', async () => {
    const { id, code, ids } = await newRoom('Ana', 'Bia')
    await prisma.room.update({ where: { id }, data: { status: 'IN_GAME' } })
    await prisma.game.create({ data: { roomId: id, modeId: 'word-hint', phase: 'voting', configSnap: {} } })
    setSessionPlayer(ids[0])
    expect((await pass(code, ids[1])).status).toBe(409)
    expect(await theHost(id)).toBe(ids[0])
  })

  it('toques simultâneos pra pessoas diferentes: um vale, e sobra um host só', async () => {
    const { id, ids } = await newRoom('Ana', 'Bia', 'Léo', 'Rebeca')
    const results = await Promise.all(ids.slice(1).map((to) => moveHost(id, ids[0], to)))
    expect(results.filter((r) => r === 'ok')).toHaveLength(1)
    expect(await theHost(id)).toBe(ids[1 + results.indexOf('ok')])
  })

  it('passar pra alguém que está saindo no mesmo instante nunca deixa a sala sem host', async () => {
    for (let i = 0; i < 3; i++) {
      const { id, code, ids } = await newRoom('Ana', 'Bia', 'Léo')
      setSessionPlayer(ids[1])
      const leaving = leave(jsonRequest('http://localhost/x', undefined), ctx(code))
      await Promise.all([leaving, moveHost(id, ids[0], ids[1])])
      expect([ids[0], ids[2]]).toContain(await theHost(id))
    }
  })

  it('ensureHost prefere quem está conectado e não mexe se já há host', async () => {
    const { id, ids } = await newRoom('Ana', 'Bia', 'Léo')
    expect(await ensureHost(id)).toBeNull()
    await prisma.player.update({ where: { id: ids[1] }, data: { connected: false } })
    expect(await ensureHost(id, ids[0])).toBe(ids[2])
    expect(await theHost(id)).toBe(ids[2])
  })

  it('dois pedidos juntos ficam os dois; pedir de novo não duplica; aceitar limpa', async () => {
    const { id, code, ids } = await newRoom('Ana', 'Bia', 'Léo')
    setSessionPlayer(ids[1])
    const first = ask(code, { action: 'ask' })
    await first
    setSessionPlayer(ids[2])
    expect((await ask(code, { action: 'ask' })).status).toBe(200)
    expect((await ask(code, { action: 'ask' })).status).toBe(200)
    expect((await asks(code)).sort()).toEqual([ids[1], ids[2]].sort())
    setSessionPlayer(ids[0])
    expect((await pass(code, ids[2])).status).toBe(200)
    expect(await asks(code)).toEqual([])
    expect(await theHost(id)).toBe(ids[2])
  })

  it('recusado espera pra pedir de novo; desistir não tem espera', async () => {
    const { id, code, ids } = await newRoom('Ana', 'Bia', 'Léo')
    setSessionPlayer(ids[1])
    await ask(code, { action: 'ask' })
    expect((await ask(code, { action: 'cancel' })).status).toBe(200)
    expect(await asks(code)).toEqual([])
    expect((await ask(code, { action: 'ask' })).status).toBe(200)
    setSessionPlayer(ids[0])
    expect((await ask(code, { action: 'refuse', playerId: ids[1] })).status).toBe(200)
    expect(publish).toHaveBeenLastCalledWith('host:refused', { playerId: ids[1] })
    setSessionPlayer(ids[1])
    expect((await ask(code, { action: 'ask' })).status).toBe(429)
    expect(await asks(code)).toEqual([])
    await prisma.room.update({ where: { id }, data: { config: { hostRefusals: { [ids[1]]: Date.now() - 1 } } } })
    expect((await ask(code, { action: 'ask' })).status).toBe(200)
  })

  it('só o host recusa, o host não pede, e com partida rolando ninguém pede', async () => {
    const { id, code, ids } = await newRoom('Ana', 'Bia', 'Léo')
    setSessionPlayer(ids[1])
    await ask(code, { action: 'ask' })
    setSessionPlayer(ids[2])
    expect((await ask(code, { action: 'refuse', playerId: ids[1] })).status).toBe(403)
    setSessionPlayer(ids[0])
    expect((await ask(code, { action: 'ask' })).status).toBe(409)
    await prisma.room.update({ where: { id }, data: { status: 'IN_GAME' } })
    await prisma.game.create({ data: { roomId: id, modeId: 'word-hint', phase: 'voting', configSnap: {} } })
    setSessionPlayer(ids[2])
    expect((await ask(code, { action: 'ask' })).status).toBe(409)
  })
})
