import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { startGame } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET } from './route'

function call(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/me`, undefined, 'GET')
  return GET(req, { params: Promise.resolve({ id: gameId }) })
}

describe('GET /api/games/[id]/me', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('retorna o próprio segredo (role + secret) pra quem joga', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(players[0].id)

    const res = await call(game.id)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(['civilian', 'impostor']).toContain(data.role)
    expect(data.secret).toBeTruthy()
  })

  // Regra crítica de segurança do §5 do CLAUDE.md: quem-sou-eu é o único
  // jogador que NUNCA pode ver o próprio segredo antes do reveal.
  it('quem-sou-eu: nunca revela o próprio personagem antes do reveal', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })
    setSessionPlayer(players[0].id)

    const res = await call(game.id)
    const data = await res.json()
    expect(data.secret.character).toBeNull()
  })

  // Regressão: o card devolvido aqui vazava commonTerm/outlierTerm (guardados
  // só pro reveal) pro jogador antes da hora — o impostor conseguia ver o
  // termo comum e descobrir na hora que era o destoante, furando o design do
  // modo (ver correção em route.ts e teste de isolamento cruzado em
  // lib/game/testing/cross-player-secret-isolation.test.ts).
  it('hidden-name: não revela commonTerm/outlierTerm/theme antes do reveal, só o próprio "name"', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'hidden-name',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(players[0].id)

    const res = await call(game.id)
    const data = await res.json()
    expect(data.secret.name).toBeTruthy()
    expect(data.secret.commonTerm).toBeUndefined()
    expect(data.secret.outlierTerm).toBeUndefined()
    expect(data.secret.theme).toBeUndefined()
  })

  it('sem sessão: 401', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })
    setSessionPlayer(null)

    const res = await call(game.id)
    expect(res.status).toBe(401)
  })

  it('jogo/assignment inexistente: 404', async () => {
    setSessionPlayer('qualquer-id')
    const res = await call('nao-existe')
    expect(res.status).toBe(404)
  })
})
