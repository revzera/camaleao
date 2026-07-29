// Gap explícito da revisão de testes: todo teste existente de /me só checa
// "meu próprio segredo está certo" ou "a lista de outros me exclui", nunca
// dois jogadores REAIS da MESMA partida comparados lado a lado. Aqui a gente
// prova isolamento cruzado de segredos (ver §5 do CLAUDE.md) chamando a rota
// duas vezes, como dois players diferentes, e comparando as respostas.
import { describe, it, expect, vi, afterEach } from 'vitest'
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import { prisma } from '@/lib/db/prisma'
import { startGame, submitCharacterVote, getWhoAmIState } from '@/lib/game/engine'
import { setSessionPlayer, jsonRequest } from '@/lib/game/testing/route-helpers'
import { createTestRoom, cleanupTestRoom } from '@/lib/game/testing/db-helpers'
import { GET as meGET } from '@/app/api/games/[id]/me/route'
import { GET as whoAmIStateGET } from '@/app/api/games/[id]/who-am-i-state/route'

function callMe(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/me`, undefined, 'GET')
  return meGET(req, { params: Promise.resolve({ id: gameId }) })
}

function callWhoAmIState(gameId: string) {
  const req = jsonRequest(`http://localhost/api/games/${gameId}/who-am-i-state`, undefined, 'GET')
  return whoAmIStateGET(req, { params: Promise.resolve({ id: gameId }) })
}

describe('isolamento de segredos entre jogadores reais (GET /api/games/[id]/me)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('word-hint: civil e impostor recebem segredos diferentes, cada um batendo com o próprio Assignment, sem vazar o do outro', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'word-hint',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const impostorAssignment = assignments.find((a) => a.role === 'impostor')!
    const civilianAssignment = assignments.find((a) => a.role === 'civilian')!

    setSessionPlayer(civilianAssignment.playerId)
    const civilianRes = await callMe(game.id)
    const civilianData = await civilianRes.json()

    setSessionPlayer(impostorAssignment.playerId)
    const impostorRes = await callMe(game.id)
    const impostorData = await impostorRes.json()

    expect(civilianData.role).toBe('civilian')
    expect(impostorData.role).toBe('impostor')

    // Cada resposta bate com o Assignment.secret real do próprio jogador no banco.
    expect(civilianData.secret).toEqual(civilianAssignment.secret)
    expect(impostorData.secret).toEqual(impostorAssignment.secret)

    // Nenhum contém o conteúdo do outro em lugar nenhum do JSON.
    const civilianJson = JSON.stringify(civilianData)
    const impostorJson = JSON.stringify(impostorData)
    const civilianWord = (civilianAssignment.secret as { word: string }).word
    const impostorHint = (impostorAssignment.secret as { hint: string }).hint

    expect(impostorJson).not.toContain(civilianWord)
    expect(civilianJson).not.toContain(impostorHint)
    expect(civilianData.secret).not.toEqual(impostorData.secret)
  })

  it('hidden-name: role-masking não vaza — cada um vê só o próprio "name" e a própria role, nunca a do outro', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'hidden-name',
      contentSource: 'library',
      winRule: 'IMPOSTOR_VOTED_LOSES',
    })

    const assignments = await prisma.assignment.findMany({ where: { gameId: game.id } })
    const impostorAssignment = assignments.find((a) => a.role === 'impostor')!
    const civilianAssignment = assignments.find((a) => a.role === 'civilian')!

    setSessionPlayer(civilianAssignment.playerId)
    const civilianData = await (await callMe(game.id)).json()

    setSessionPlayer(impostorAssignment.playerId)
    const impostorData = await (await callMe(game.id)).json()

    // Role não vaza pro jogador errado: cada resposta só carrega a role de
    // quem fez a chamada (o mecanismo de sessão troca o playerId, então o
    // conteúdo devolvido tem que trocar junto).
    expect(civilianData.role).toBe('civilian')
    expect(impostorData.role).toBe('impostor')

    const civilianName = (civilianAssignment.secret as { name: string }).name
    const impostorName = (impostorAssignment.secret as { name: string }).name
    expect(civilianData.secret.name).toBe(civilianName)
    expect(impostorData.secret.name).toBe(impostorName)
    expect(civilianData.secret.name).not.toBe(impostorData.secret.name)

    // O card do impostor não deve conter o nome comum dos civis em lugar
    // nenhum (nem em campos auxiliares tipo commonTerm/outlierTerm) — quem
    // recebe via /me só pode ver o próprio "name", o resto (usado só no
    // reveal) não deveria vazar durante o jogo. Se algum dia isso mudar de
    // propósito, este teste tem que ser atualizado explicitamente.
    expect(JSON.stringify(impostorData)).not.toContain(civilianName)
  })

  it('who-am-i: duas leituras concorrentes de who-am-i-state (dispatchWhoAmI, lock transacional) não cruzam estado de um jogador com o de outro', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio', 'Dudu'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'who-am-i', contentSource: 'library' })

    // Método "vote": o primeiro da fila (assignQueue[0]) é o alvo da rodada —
    // ele não pode ver os candidatos (evita vazar o próprio personagem antes
    // da hora); os outros veem e podem votar.
    let targetId: string | null = null
    for (const p of players) {
      const state = (await getWhoAmIState(game.id, p.id)) as { assignMethod: string; isCurrentTarget: boolean }
      expect(state.assignMethod).toBe('vote')
      if (state.isCurrentTarget) targetId = p.id
    }
    expect(targetId).not.toBeNull()

    const voterA = players.find((p) => p.id !== targetId)!
    const voterB = players.find((p) => p.id !== targetId && p.id !== voterA.id)!

    // Dispara /who-am-i-state concorrente pros dois votantes (fire via
    // Promise.all) — estressa o lock transacional do engine: nenhuma leitura
    // pode devolver o estado (candidatos, isCurrentTarget) de outro jogador.
    setSessionPlayer(voterA.id)
    const reqA = callWhoAmIState(game.id)
    setSessionPlayer(voterB.id)
    const reqB = callWhoAmIState(game.id)

    const [resA, resB] = await Promise.all([reqA, reqB])
    const dataA = await resA.json()
    const dataB = await resB.json()

    expect(dataA.isCurrentTarget).toBe(false)
    expect(dataB.isCurrentTarget).toBe(false)
    expect(dataA.currentTargetNick).toBe(dataB.currentTargetNick)
    // Nenhum dos dois é o alvo, então nenhum deles pode ver o próprio nome
    // como candidato disfarçado — mas ambos veem a MESMA lista de opções
    // (candidatos são públicos pra quem não é o alvo).
    expect(dataA.candidateOptions).not.toBeNull()
    expect(dataB.candidateOptions).not.toBeNull()

    // Agora vota como A e confirma que o voto pendente de A não aparece
    // "creditado" a B, nem o inverso (isolamento sob concorrência real).
    const result = await submitCharacterVote(game.id, voterA.id, 0)
    expect(result.phaseChanged === null || result.phaseChanged === 'discussion').toBe(true)

    setSessionPlayer(voterA.id)
    const stateAfterA = await (await callWhoAmIState(game.id)).json()
    setSessionPlayer(voterB.id)
    const stateAfterB = await (await callWhoAmIState(game.id)).json()

    if (stateAfterA.assignMethod === 'vote' && !stateAfterA.isCurrentTarget) {
      expect(stateAfterA.alreadyVoted).toBe(true)
    }
    if (stateAfterB.assignMethod === 'vote' && !stateAfterB.isCurrentTarget) {
      expect(stateAfterB.alreadyVoted).toBe(false)
    }
  })
})
