// Caminho completo da memória por aparelho: engine + Postgres.
import { describe, it, expect, afterEach, vi } from 'vitest'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/db/prisma'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { startGame, skipPendingAnswers, advanceReveal } from '../engine'
import { linkPlayerDevice, loadDrawMemory, recordShown } from './seen'
import { quemSabeMaisLibrary } from './library/quem-sabe-mais'

const MODE = 'quem-sabe-mais'
const rooms: string[] = []
const devices: string[] = []

afterEach(async () => {
  for (const id of rooms.splice(0)) await cleanupTestRoom(id)
  await prisma.seenContent.deleteMany({ where: { deviceId: { in: devices.splice(0) } } })
})

function group(size: number) {
  const ids = Array.from({ length: size }, () => `teste-${randomUUID()}`)
  devices.push(...ids)
  return ids
}

/** Sala nova, com jogadores novos, nos aparelhos dados (null = sem aparelho). */
async function newRoom(deviceIds: (string | null)[]) {
  const { room, players } = await createTestRoom(deviceIds.map((_, i) => `P${i}`))
  rooms.push(room.id)
  await Promise.all(players.map((p, i) => deviceIds[i] && linkPlayerDevice(p.id, deviceIds[i])))
  return { room, host: players[0].id, players }
}

const start = (code: string, host: string, rounds: number, category?: string) =>
  startGame(code, host, { modeId: MODE, contentSource: 'library', rounds, category })
const drawn = (game: { configSnap: unknown }) =>
  (game.configSnap as { qsmRoundQuestions: { id: string }[] }).qsmRoundQuestions.map((q) => q.id)
const seenBy = (deviceId: string) => prisma.seenContent.findMany({ where: { deviceId, modeId: MODE } })

describe('memória por aparelho', () => {
  it('mesmo grupo em salas novas vê o tema inteiro antes de repetir, e volta pelo mais antigo', async () => {
    const ids = group(2)
    const size = quemSabeMaisLibrary.filter((q) => q.category === 'livros').length
    const order: string[] = []
    for (let i = 0; i < size + 1; i++) {
      const { room, host } = await newRoom(ids)
      order.push(drawn(await start(room.code, host, 1, 'livros'))[0])
    }
    expect(new Set(order.slice(0, size)).size).toBe(size)
    expect(order[size]).toBe(order[0])
  })

  it('só conta como vista a pergunta que apareceu, uma vez, mesmo com toque duplo', async () => {
    const [device] = group(1)
    const { room, host } = await newRoom([device, null])
    const game = await start(room.code, host, 3)
    const [first, second] = drawn(game)
    expect((await seenBy(device)).map((s) => s.contentId)).toEqual([first])

    await skipPendingAnswers(game.id, host)
    for (let i = 0; i < 2; i++) await advanceReveal(game.id, host)
    await Promise.allSettled([advanceReveal(game.id, host), advanceReveal(game.id, host)])

    const rows = await seenBy(device)
    expect(rows.map((s) => s.contentId).sort()).toEqual([first, second].sort())
    expect(rows.every((s) => s.timesSeen === 1)).toBe(true)
  })

  it('grupo misto: conta quantas pessoas presentes já viram cada item', async () => {
    const ids = group(4)
    const three = await newRoom(ids.slice(0, 3))
    await recordShown(three.room.id, MODE, [{ id: 'visto-por-3' }])
    const one = await newRoom([ids[3]])
    await recordShown(one.room.id, MODE, [{ id: 'visto-por-1' }])
    try {
      const all = await newRoom(ids)
      const { seen } = await loadDrawMemory(prisma, all.room.id, MODE)
      expect(seen['visto-por-3'].by).toBe(3)
      expect(seen['visto-por-1'].by).toBe(1)
      expect(Math.abs(seen['visto-por-1'].last - Date.now())).toBeLessThan(120_000)
    } finally {
      await prisma.contentUsage.deleteMany({ where: { id: { in: [`${MODE}:visto-por-3`, `${MODE}:visto-por-1`] } } })
    }
  })

  it('quem não pode ver o item não fica com ele marcado', async () => {
    const [a, b] = group(2)
    const { room, players } = await newRoom([a, b])
    await recordShown(room.id, 'who-am-i', [{ id: 'Teste Escondido', hiddenFrom: players[1].id }])
    try {
      const rows = await prisma.seenContent.findMany({ where: { deviceId: { in: [a, b] } } })
      expect(rows.map((r) => r.deviceId)).toEqual([a])
    } finally {
      await prisma.contentUsage.deleteMany({ where: { id: 'who-am-i:Teste Escondido' } })
    }
  })

  it('sem nenhum aparelho a partida começa normalmente', async () => {
    const { room, host } = await newRoom([null, null, null])
    expect((await start(room.code, host, 3)).phase).toBe('answering')
  })

  it('tema com menos perguntas que o pedido joga com as que tem', async () => {
    const { room, host } = await newRoom([null, null])
    const game = await start(room.code, host, 5, 'espaço')
    expect(drawn(game)).toHaveLength(2)
    expect((game.configSnap as { qsmRoundCount: number }).qsmRoundCount).toBe(2)
  })
})

it('código no ar antes da migração: sorteia pelo uso geral, sem consultar tabela que não existe', async () => {
  vi.resetModules()
  const fresh = await import('./seen')
  const queryRaw = vi.fn().mockResolvedValue([{ ok: false }])
  const client = { $queryRaw: queryRaw, contentUsage: { findMany: async () => [{ id: `${MODE}:x`, timesUsed: 7 }] } }
  const memory = await fresh.loadDrawMemory(client as unknown as typeof prisma, 'sala', MODE)
  expect(memory).toEqual({ usage: { x: 7 }, seen: {} })
  expect(queryRaw).toHaveBeenCalledTimes(1)
})
