import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { POST } from './route'

function call(code: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/rooms/${code}/lobby-config`, body)
  return POST(req, { params: Promise.resolve({ code }) })
}

describe('POST /api/rooms/[code]/lobby-config', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('host atualiza a configuração do modo com sucesso', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { modeId: 'word-hint', contentSource: 'library', rounds: 3 })
    expect(res.status).toBe(200)

    const updated = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updated?.modeId).toBe('word-hint')
  })

  it('preserva chaves de anti-repetição (ex.: qsmUsedQuestionIds) já gravadas em Room.config — não pode fazer overwrite total', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.room.update({
      where: { id: room.id },
      data: { config: { qsmUsedQuestionIds: ['pergunta-1', 'pergunta-2'] } },
    })
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 5 })
    expect(res.status).toBe(200)

    const updated = await prisma.room.findUnique({ where: { id: room.id } })
    const config = updated!.config as Record<string, unknown>
    expect(config.qsmUsedQuestionIds).toEqual(['pergunta-1', 'pergunta-2'])
    expect(config.rounds).toBe(5)
  })

  it('guarda as escolhas do modo, também quando o host ainda não escolheu o tamanho', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)
    const choices = { rankStyle: 'escritas', rankLength: null, medidaStyle: 'opostos', medidaLength: 'uma', pistasJudge: null }
    expect((await call(room.code, { modeId: 'ranking-maluco', ...choices })).status).toBe(200)
    const updated = await prisma.room.findUnique({ where: { id: room.id } })
    expect(updated!.config).toMatchObject(choices)
  })

  it('não-host não pode alterar: 403', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[1].id)

    const res = await call(room.code, { modeId: 'word-hint' })
    expect(res.status).toBe(403)
  })

  it('só funciona no lobby: 400 quando já em jogo', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    await prisma.room.update({ where: { id: room.id }, data: { status: 'IN_GAME' } })
    setSessionPlayer(players[0].id)

    const res = await call(room.code, { modeId: 'word-hint' })
    expect(res.status).toBe(400)
  })

  it('modeId ausente: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(players[0].id)

    const res = await call(room.code, {})
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401', async () => {
    const { room } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    setSessionPlayer(null)

    const res = await call(room.code, { modeId: 'word-hint' })
    expect(res.status).toBe(401)
  })
})
