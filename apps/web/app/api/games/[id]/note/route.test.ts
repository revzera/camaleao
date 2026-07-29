import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET, POST } from './route'

function callPost(gameId: string, body: unknown) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/note`, body)
  return POST(req, { params: Promise.resolve({ id: gameId }) })
}
function callGet(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/note`, undefined, 'GET')
  return GET(req, { params: Promise.resolve({ id: gameId }) })
}

describe('/api/games/[id]/note', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('começa vazia, salva e lê de volta a própria anotação', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(players[0].id)

    const empty = await callGet(game.id)
    expect((await empty.json()).text).toBe('')

    const saveRes = await callPost(game.id, { text: 'mulher, loira, cantora' })
    expect(saveRes.status).toBe(200)

    const after = await callGet(game.id)
    expect((await after.json()).text).toBe('mulher, loira, cantora')
  })

  it('salvar de novo sobrescreve (upsert), não duplica', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(players[0].id)

    await callPost(game.id, { text: 'primeira versão' })
    await callPost(game.id, { text: 'segunda versão' })
    const res = await callGet(game.id)
    expect((await res.json()).text).toBe('segunda versão')
  })

  it('anotação de um jogador não vaza pra outro', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })

    setSessionPlayer(players[0].id)
    await callPost(game.id, { text: 'segredo da Ana' })

    setSessionPlayer(players[1].id)
    const res = await callGet(game.id)
    expect((await res.json()).text).toBe('')
  })

  it('texto longo demais: 400', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(players[0].id)

    const res = await callPost(game.id, { text: 'x'.repeat(501) })
    expect(res.status).toBe(400)
  })

  it('sem sessão: 401 no GET e no POST', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(null)

    expect((await callGet(game.id)).status).toBe(401)
    expect((await callPost(game.id, { text: 'x' })).status).toBe(401)
  })
})
