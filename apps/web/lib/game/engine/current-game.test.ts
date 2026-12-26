import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { getCurrentGame, getPublicGameState, resetToLobby, startGame, type GameConfig } from './index'

const rooms: string[] = []
afterEach(async () => { await Promise.all(rooms.splice(0).map(cleanupTestRoom)) })

const begin = async () => {
  const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
  rooms.push(room.id)
  const start = () => startGame(room.code, players[0].id, { modeId: 'word-hint', contentSource: 'library' } as GameConfig)
  return { room, host: players[0].id, start, game: await start() }
}
const end = (id: string, phase: string) => prisma.game.update({ where: { id }, data: { phase, endedAt: new Date() } })

describe('a partida que a sala está vendo', () => {
  it('quem recarrega no resultado continua no resultado', async () => {
    const { room, game } = await begin()
    await end(game.id, 'reveal')
    expect((await getCurrentGame(room.id))?.id).toBe(game.id)
  })

  it('partida abortada, sem resultado, não prende ninguém', async () => {
    const { room, game } = await begin()
    await end(game.id, 'clueGiving')
    expect(await getCurrentGame(room.id)).toBeNull()
  })

  it('avisa que a tela ficou velha quando a sala volta pro lobby ou começa outra', async () => {
    const { host, start, game } = await begin()
    expect((await getPublicGameState(game.id))!.over).toBe(false)
    await end(game.id, 'reveal')
    await resetToLobby(game.id, host)
    expect((await getPublicGameState(game.id))!.over).toBe(true)
    const next = await start()
    // O celular que dormiu perdeu a volta pro lobby: a sala já está em outra partida.
    expect((await getPublicGameState(game.id))!.over).toBe(true)
    expect((await getPublicGameState(next.id))!.over).toBe(false)
  })
})
