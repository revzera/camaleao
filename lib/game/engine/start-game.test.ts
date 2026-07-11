import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { startGame } from './index'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'

// Cobre o bug real de playtest: host não conseguia reiniciar partida quando
// todo mundo já tinha voltado pro lobby (ver commit a4a8079). Room.status
// ficava preso em IN_GAME mesmo com a partida realmente terminada.
describe('startGame — recuperação de Room.status desatualizado', () => {
  let roomId: string | null = null

  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('libera novo jogo quando o anterior já terminou (endedAt setado) mas Room.status ficou IN_GAME', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    await prisma.game.create({
      data: { roomId: room.id, modeId: 'who-am-i', phase: 'reveal', configSnap: {}, endedAt: new Date() },
    })
    await prisma.room.update({ where: { id: room.id }, data: { status: 'IN_GAME' } })

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    expect(game.phase).toBe('characterAssign')
  })

  it('libera novo jogo quando o anterior ficou pra trás (endedAt null) mas ninguém está mais conectado', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    await prisma.game.create({
      data: { roomId: room.id, modeId: 'who-am-i', phase: 'discussion', configSnap: {} },
    })
    await prisma.room.update({ where: { id: room.id }, data: { status: 'IN_GAME' } })
    await prisma.player.updateMany({ where: { roomId: room.id }, data: { connected: false } })

    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    expect(game.phase).toBe('characterAssign')
  })

  it('bloqueia quando o jogo está realmente em andamento (alguém conectado)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    await prisma.game.create({
      data: { roomId: room.id, modeId: 'who-am-i', phase: 'discussion', configSnap: {} },
    })
    await prisma.room.update({ where: { id: room.id }, data: { status: 'IN_GAME' } })

    await expect(
      startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' }),
    ).rejects.toThrow(/Jogo já em andamento/)
  })

  it('só o host pode iniciar', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    await expect(
      startGame(room.code, players[1].id, { modeId: 'who-am-i', contentSource: 'library' }),
    ).rejects.toThrow(/Apenas o host/)
  })

  it('exige o mínimo de jogadores do modo', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id

    // who-am-i exige minPlayers: 3
    await expect(
      startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' }),
    ).rejects.toThrow(/Mínimo de/)
  })
})
