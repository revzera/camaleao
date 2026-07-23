import { describe, it, expect, afterEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import {
  startGame, submitGuess, submitBet, advanceReveal, skipPendingAnswers, getPublicGameState, resetToLobby,
} from '../engine'
import { createTestRoom, cleanupTestRoom } from '../testing/db-helpers'
import { PLACEMENT_COINS, rankRoundClosestFarthest } from './quem-sabe-mais'
import { quemSabeMaisLibrary, quemSabeMaisCategories } from '../content/library/quem-sabe-mais'

async function currentAnswer(gameId: string): Promise<number> {
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  const snap = game!.configSnap as Record<string, unknown>
  return snap.qsmCurrentAnswer as number
}

/** Avança a revelação da rodada corrente até o fim (phaseChanged truthy). */
async function revealRoundToEnd(gameId: string, hostId: string): Promise<string> {
  for (let i = 0; i < 30; i++) {
    const { phaseChanged } = await advanceReveal(gameId, hostId)
    if (phaseChanged) return phaseChanged
  }
  throw new Error('revealRoundToEnd: não convergiu')
}

/** Toda rodada que é a ÚLTIMA do jogo passa por 'betting' antes de
 * 'roundReveal', mesmo em partidas de 1 rodada só. Este helper fecha a fase
 * de aposta sem ninguém apostar de verdade (host força), pra testes que só
 * querem chegar no reveal e checar o placar/ranking, não o mecanismo de aposta. */
async function skipBettingIfOpen(gameId: string, hostId: string): Promise<void> {
  const state = await getPublicGameState(gameId)
  if (state!.phase === 'betting') {
    await skipPendingAnswers(gameId, hostId)
  }
}

describe('quem-sabe-mais — palpite numérico + aposta final', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('partida completa: setup → rodadas → aposta final → reveal', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })

    const state = await getPublicGameState(game.id)
    expect(state!.phase).toBe('answering')
    expect(state!.currentQuestionText).toBeTruthy()

    // Rodada 1 (não é a última — vai direto pra roundReveal): Ana mais
    // perto, Bia estoura, Caio no meio.
    const answer1 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer1 - 1)
    await submitGuess(game.id, players[1].id, answer1 + 999) // estoura
    const r1 = await submitGuess(game.id, players[2].id, answer1 - 5)
    expect(r1.phaseChanged).toBe('roundReveal')

    const finalPhase1 = await revealRoundToEnd(game.id, players[0].id)
    expect(finalPhase1).toBe('answering') // ainda tem rodada 2

    const midGame = await prisma.game.findUnique({ where: { id: game.id } })
    const midSnap = midGame!.configSnap as Record<string, unknown>
    const coinsAfterRound1 = { ...(midSnap.qsmPlayerCoins as Record<string, number>) }
    expect(coinsAfterRound1[players[0].id]).toBe(PLACEMENT_COINS[0])
    expect(coinsAfterRound1[players[1].id]).toBe(0) // estourou
    expect(coinsAfterRound1[players[2].id]).toBe(PLACEMENT_COINS[1])

    // Rodada 2 (última): palpites, depois aposta.
    const answer2 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer2 - 1)
    await submitGuess(game.id, players[1].id, answer2 - 2)
    const r2 = await submitGuess(game.id, players[2].id, answer2 - 3)
    expect(r2.phaseChanged).toBe('betting')

    const stateBetting = await getPublicGameState(game.id)
    expect(stateBetting!.phase).toBe('betting')

    // Na fase de aposta, o palpite numérico de todo mundo já é visível (é
    // assim que a aposta vira uma decisão informada) — mas quem chegou mais
    // perto e a resposta certa continuam escondidos até a revelação de
    // verdade, senão dava pra saber o resultado antes de apostar.
    expect(stateBetting!.qsmCurrentRoundGuesses).toEqual({
      [players[0].id]: answer2 - 1,
      [players[1].id]: answer2 - 2,
      [players[2].id]: answer2 - 3,
    })
    expect(stateBetting!.qsmCurrentRoundResult).toBeNull()
    expect(JSON.stringify(stateBetting)).not.toContain(`"answer":${answer2}`)

    await submitBet(game.id, players[0].id, players[0].id, 1) // aposta em si mesmo
    await submitBet(game.id, players[1].id, players[0].id, 0) // Bia está zerada — aposta 0
    const rBet = await submitBet(game.id, players[2].id, players[1].id, 0)
    expect(rBet.phaseChanged).toBe('roundReveal')

    const finalPhase = await revealRoundToEnd(game.id, players[0].id)
    expect(finalPhase).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    expect(final?.phase).toBe('reveal')
    const result = final?.result as { winner: string; winnerPlayerIds?: string[] } | null
    expect(['players', 'draw']).toContain(result?.winner)
  })

  it('empate de distância: dois jogadores dividem a mesma colocação', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })

    const answer = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer - 3)
    await submitGuess(game.id, players[1].id, answer - 3) // mesma distância = empate no 1º lugar
    const r = await submitGuess(game.id, players[2].id, answer - 10)
    expect(r.phaseChanged).toBe('betting') // rodada única = também é a última

    await skipBettingIfOpen(game.id, players[0].id)
    const finalPhase = await revealRoundToEnd(game.id, players[0].id)
    expect(finalPhase).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { winner: string } | null
    // Ana e Bia empatadas em 1º (mesma moeda), Caio em 2º — ninguém tira a de
    // 1º por causa do empate.
    const snap = final!.configSnap as Record<string, unknown>
    const coins = snap.qsmPlayerCoins as Record<string, number>
    expect(coins[players[0].id]).toBe(coins[players[1].id])
    expect(coins[players[0].id]).toBe(PLACEMENT_COINS[0])
    expect(coins[players[2].id]).toBe(PLACEMENT_COINS[1])
    expect(result?.winner).toBe('draw')
  })

  it('todo mundo estoura: ninguém pontua, mas a rodada fecha normalmente', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })

    const answer = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer + 1)
    await submitGuess(game.id, players[1].id, answer + 100)
    const r = await submitGuess(game.id, players[2].id, answer + 5)
    expect(r.phaseChanged).toBe('betting')

    await skipBettingIfOpen(game.id, players[0].id)
    const finalPhase = await revealRoundToEnd(game.id, players[0].id)
    expect(finalPhase).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = final!.configSnap as Record<string, unknown>
    const coins = snap.qsmPlayerCoins as Record<string, number>
    expect(Object.values(coins).every((c) => c === 0)).toBe(true)
  })

  it('aposta certa dobra o valor apostado (usando saldo acumulado de rodada anterior)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })

    // Rodada 1 (não é última): Ana ganha e acumula moedas antes da aposta existir.
    const answer1 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer1 - 1)
    await submitGuess(game.id, players[1].id, answer1 - 50)
    await revealRoundToEnd(game.id, players[0].id)

    const midGame = await prisma.game.findUnique({ where: { id: game.id } })
    const midSnap = midGame!.configSnap as Record<string, unknown>
    const balanceBeforeBet = (midSnap.qsmPlayerCoins as Record<string, number>)[players[0].id]
    expect(balanceBeforeBet).toBe(PLACEMENT_COINS[0])

    // Rodada 2 (última): Ana aposta em si mesma (correto — ela ganha de novo).
    const answer2 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer2 - 1) // Ana ganha de novo
    await submitGuess(game.id, players[1].id, answer2 - 50)

    const state = await getPublicGameState(game.id)
    expect(state!.phase).toBe('betting')

    await submitBet(game.id, players[0].id, players[0].id, 2) // aposta certa
    await submitBet(game.id, players[1].id, players[0].id, 0)

    const final = await revealRoundToEnd(game.id, players[0].id)
    expect(final).toBe('reveal')

    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = g!.configSnap as Record<string, unknown>
    const coins = snap.qsmPlayerCoins as Record<string, number>
    // Ana: saldo anterior (5) + 5 (1º lugar de novo) + 2 (aposta certa dobrada) = 12
    expect(coins[players[0].id]).toBe(balanceBeforeBet + PLACEMENT_COINS[0] + 2)
  })

  it('aposta errada perde o valor apostado (usando saldo acumulado de rodada anterior)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })

    // Rodada 1 (não é última): Ana ganha e acumula moedas antes da aposta existir.
    const answer1 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer1 - 1)
    await submitGuess(game.id, players[1].id, answer1 - 50)
    await revealRoundToEnd(game.id, players[0].id)

    const midGame = await prisma.game.findUnique({ where: { id: game.id } })
    const midSnap = midGame!.configSnap as Record<string, unknown>
    const balanceBeforeBet = (midSnap.qsmPlayerCoins as Record<string, number>)[players[0].id]
    expect(balanceBeforeBet).toBe(PLACEMENT_COINS[0])

    // Rodada 2 (última): Ana aposta em Bia (errado — Ana continua ganhando).
    const answer2 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer2 - 1) // Ana ganha de novo
    await submitGuess(game.id, players[1].id, answer2 - 50)

    await submitBet(game.id, players[0].id, players[1].id, 3) // aposta errada
    await submitBet(game.id, players[1].id, players[1].id, 0)

    const final = await revealRoundToEnd(game.id, players[0].id)
    expect(final).toBe('reveal')

    const g = await prisma.game.findUnique({ where: { id: game.id } })
    const snap = g!.configSnap as Record<string, unknown>
    const coins = snap.qsmPlayerCoins as Record<string, number>
    // Ana: saldo anterior (5) + 5 (1º lugar de novo) - 3 (aposta errada) = 7
    expect(coins[players[0].id]).toBe(balanceBeforeBet + PLACEMENT_COINS[0] - 3)
  })

  it('aposta em si mesmo é permitida', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })

    const answer = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer - 1)
    await submitGuess(game.id, players[1].id, answer - 50)

    const res = await submitBet(game.id, players[0].id, players[0].id, 0)
    expect(res.phaseChanged).toBe(null)
    const state = await getPublicGameState(game.id)
    expect(state!.qsmBettedPlayerIds).toContain(players[0].id)
  })

  it('skipPendingAnswers força fechamento na fase de palpites', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })

    const answer = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer - 1)
    // Bia e Caio nunca respondem — host força.

    const result = await skipPendingAnswers(game.id, players[0].id)
    expect(result.phaseChanged).toBe('roundReveal')

    const state = await prisma.game.findUnique({ where: { id: game.id } })
    expect(state?.phase).toBe('roundReveal')
  })

  it('skipPendingAnswers força fechamento na fase de aposta', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })

    const answer = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer - 1)
    await submitGuess(game.id, players[1].id, answer - 2)

    const state = await getPublicGameState(game.id)
    expect(state!.phase).toBe('betting')

    // Ninguém aposta — host força.
    const result = await skipPendingAnswers(game.id, players[0].id)
    expect(result.phaseChanged).toBe('roundReveal')
  })

  it('não-host não pode pular pendentes', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })

    await expect(skipPendingAnswers(game.id, players[1].id)).rejects.toThrow()
  })

  it('resolveOutcome: empate de moedas → winner "draw"', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })

    // Ninguém envia palpite válido dentro do prazo — host força a rodada,
    // ninguém pontua (empate 0 a 0), depois força a aposta também.
    await skipPendingAnswers(game.id, players[0].id)
    await skipBettingIfOpen(game.id, players[0].id)
    const finalPhase = await revealRoundToEnd(game.id, players[0].id)
    expect(finalPhase).toBe('reveal')

    const final = await prisma.game.findUnique({ where: { id: game.id } })
    const result = final?.result as { winner: string } | null
    expect(result?.winner).toBe('draw')
  })

  it('getPublicGameState nunca expõe a resposta certa antes do revealStep alcançar', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })

    const answer = await currentAnswer(game.id)

    // Estado ANTES de qualquer palpite: resposta não pode vazar.
    const beforeState = await getPublicGameState(game.id)
    expect(JSON.stringify(beforeState)).not.toContain(`"answer":${answer}`)

    await submitGuess(game.id, players[0].id, answer - 1)
    await submitGuess(game.id, players[1].id, answer - 2)
    const r = await submitGuess(game.id, players[2].id, answer - 3)
    expect(r.phaseChanged).toBe('roundReveal')

    // Rodada fechada mas ninguém revelado ainda: resposta continua oculta.
    const closedState = await getPublicGameState(game.id)
    expect(JSON.stringify(closedState)).not.toContain(`"answer":${answer}`)
    expect(closedState!.qsmCurrentRoundResult).toBeTruthy()

    // Revela 2 de 3 jogadores (não todos): ainda oculta.
    await advanceReveal(game.id, players[0].id)
    const partialState = await getPublicGameState(game.id)
    expect(JSON.stringify(partialState)).not.toContain(`"answer":${answer}`)
  })

  it('não repete pergunta numa segunda partida na mesma sala', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    const game1 = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
    const snap1 = (await prisma.game.findUnique({ where: { id: game1.id } }))!.configSnap as Record<string, unknown>
    const usedIn1 = (snap1.qsmRoundQuestions as { id: string }[]).map((q) => q.id)

    await resetToLobby(game1.id, players[0].id)

    const game2 = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2 })
    const snap2 = (await prisma.game.findUnique({ where: { id: game2.id } }))!.configSnap as Record<string, unknown>
    const usedIn2 = (snap2.qsmRoundQuestions as { id: string }[]).map((q) => q.id)

    expect(usedIn2.some((id) => usedIn1.includes(id))).toBe(false)

    const room2 = await prisma.room.findUnique({ where: { id: room.id } })
    const roomConfig = room2!.config as Record<string, unknown>
    expect(roomConfig.qsmUsedQuestionIds).toEqual(expect.arrayContaining([...usedIn1, ...usedIn2]))
  })

  it('dá a volta (reseta o histórico) quando a sala já esgotou quase toda a biblioteca', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id

    // Simula uma sala que já jogou quase todas as perguntas da biblioteca —
    // só sobra 1 disponível, mas a próxima partida pede 5 rodadas.
    const almostAllIds = quemSabeMaisLibrary.slice(0, quemSabeMaisLibrary.length - 1).map((q) => q.id)
    await prisma.room.update({ where: { id: room.id }, data: { config: { qsmUsedQuestionIds: almostAllIds } } })

    const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 5 })
    const snap = (await prisma.game.findUnique({ where: { id: game.id } }))!.configSnap as Record<string, unknown>
    expect((snap.qsmRoundQuestions as unknown[]).length).toBe(5) // não travou o início da partida
  })

  it('registra uso global por pergunta (ContentUsage), persistindo entre salas diferentes', async () => {
    // ContentUsage é global (não é limpo pelo cascade de Room) — limpa
    // explicitamente ao final pra não poluir o banco entre rodadas de teste.
    // A suíte roda com maxWorkers>1 contra o mesmo Postgres real, então
    // outros testes podem incrementar as MESMAS perguntas ao mesmo tempo —
    // por isso compara por DELTA (antes/depois), nunca valor absoluto.
    let usedIds: string[] = []
    try {
      const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
      roomId = room.id
      const game = await startGame(room.code, players[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 3 })
      const snap = (await prisma.game.findUnique({ where: { id: game.id } }))!.configSnap as Record<string, unknown>
      usedIds = (snap.qsmRoundQuestions as { id: string }[]).map((q) => q.id)

      const rows = await prisma.contentUsage.findMany({
        where: { id: { in: usedIds.map((id) => `quem-sabe-mais:${id}`) } },
      })
      expect(rows).toHaveLength(usedIds.length)
      expect(rows.every((r) => r.timesUsed >= 1)).toBe(true)
      const baseline = new Map(rows.map((r) => [r.id, r.timesUsed]))

      // Uma SEGUNDA sala (não a mesma) usando a mesma pergunta incrementa,
      // não recria — é assim que o contador é de verdade global. Força a
      // sobreposição marcando o resto da biblioteca inteira como "já usado"
      // na config da sala 2 (mesmo mecanismo de exclusão da sala), sobrando
      // só os 3 ids da sala 1 como opção — bem mais barato que pedir a
      // biblioteca inteira de verdade (isso já estourou timeout de transação
      // com uma biblioteca grande).
      const other = await createTestRoom(['Dudu', 'Ellen', 'Fabi'])
      try {
        const restOfLibrary = quemSabeMaisLibrary.map((q) => q.id).filter((id) => !usedIds.includes(id))
        await prisma.room.update({ where: { id: other.room.id }, data: { config: { qsmUsedQuestionIds: restOfLibrary } } })

        const game2 = await startGame(other.room.code, other.players[0].id, {
          modeId: 'quem-sabe-mais', contentSource: 'library', rounds: usedIds.length,
        })
        const snap2 = (await prisma.game.findUnique({ where: { id: game2.id } }))!.configSnap as Record<string, unknown>
        const usedIn2 = (snap2.qsmRoundQuestions as { id: string }[]).map((q) => q.id)
        expect(usedIn2.sort()).toEqual([...usedIds].sort()) // só sobrou essa opção mesmo
        usedIds = [...new Set([...usedIds, ...usedIn2])]

        const rowsAfter = await prisma.contentUsage.findMany({
          where: { id: { in: usedIds.map((id) => `quem-sabe-mais:${id}`) } },
        })
        // Toda pergunta da 1ª sala precisa ter subido de valor (segunda
        // sala pegou a biblioteca inteira, logo repetiu todas elas).
        const grewForAll = [...baseline.entries()].every(([id, before]) => {
          const after = rowsAfter.find((r) => r.id === id)?.timesUsed ?? 0
          return after > before
        })
        expect(grewForAll).toBe(true)
      } finally {
        await cleanupTestRoom(other.room.id)
      }
    } finally {
      await prisma.contentUsage.deleteMany({ where: { id: { in: usedIds.map((id) => `quem-sabe-mais:${id}`) } } })
    }
  })

  it('respeita filtro de categoria — só sorteia perguntas daquela categoria', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const category = quemSabeMaisCategories[0]

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 3, category,
    })
    const snap = (await prisma.game.findUnique({ where: { id: game.id } }))!.configSnap as Record<string, unknown>
    const questions = snap.qsmRoundQuestions as { id: string }[]
    const libraryById = new Map(quemSabeMaisLibrary.map((q) => [q.id, q]))
    expect(questions.every((q) => libraryById.get(q.id)?.category === category)).toBe(true)
  })

  it('dá a volta o ciclo de categoria (não trava mesmo esgotando só aquela categoria)', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const category = quemSabeMaisCategories[0]
    const categoryIds = quemSabeMaisLibrary.filter((q) => q.category === category).map((q) => q.id)

    // Sala já usou quase todas as perguntas DAQUELA categoria (mas nada de
    // outras categorias) — próxima partida ainda pede mais do que sobrou.
    const almostAll = categoryIds.slice(0, categoryIds.length - 1)
    await prisma.room.update({ where: { id: room.id }, data: { config: { qsmUsedQuestionIds: almostAll } } })

    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: Math.min(categoryIds.length, 3), category,
    })
    const snap = (await prisma.game.findUnique({ where: { id: game.id } }))!.configSnap as Record<string, unknown>
    expect((snap.qsmRoundQuestions as unknown[]).length).toBe(Math.min(categoryIds.length, 3))
  })
})

describe('rankRoundClosestFarthest — regra "mais perto/mais longe"', () => {
  it('quem chega mais perto ganha +1, quem chega mais longe perde -1, meio-termo fica 0', () => {
    const answer = 100
    const results = rankRoundClosestFarthest(['p1', 'p2', 'p3'], { p1: 98, p2: 80, p3: 95 }, answer)
    // p1: dist 2 (menor) → +1 | p3: dist 5 (meio) → 0 | p2: dist 20 (maior) → -1
    expect(results.find((r) => r.playerId === 'p1')!.coins).toBe(1)
    expect(results.find((r) => r.playerId === 'p3')!.coins).toBe(0)
    expect(results.find((r) => r.playerId === 'p2')!.coins).toBe(-1)
    expect(results.every((r) => r.qualified)).toBe(true)
    expect(results.every((r) => r.place === null)).toBe(true)
  })

  it('estourar (palpite acima da resposta) não desqualifica nem impede ganhar', () => {
    const results = rankRoundClosestFarthest(['p1', 'p2'], { p1: 105, p2: 50 }, 100)
    expect(results.find((r) => r.playerId === 'p1')!.coins).toBe(1) // dist 5, mais perto mesmo estourando
    expect(results.find((r) => r.playerId === 'p2')!.coins).toBe(-1) // dist 50
  })

  it('empate na distância mínima: todos os empatados ganham +1', () => {
    const results = rankRoundClosestFarthest(['p1', 'p2', 'p3'], { p1: 98, p2: 102, p3: 50 }, 100)
    expect(results.find((r) => r.playerId === 'p1')!.coins).toBe(1)
    expect(results.find((r) => r.playerId === 'p2')!.coins).toBe(1)
    expect(results.find((r) => r.playerId === 'p3')!.coins).toBe(-1)
  })

  it('empate na distância máxima: todos os empatados perdem -1', () => {
    const results = rankRoundClosestFarthest(['p1', 'p2', 'p3'], { p1: 99, p2: 50, p3: 150 }, 100)
    expect(results.find((r) => r.playerId === 'p1')!.coins).toBe(1)
    expect(results.find((r) => r.playerId === 'p2')!.coins).toBe(-1)
    expect(results.find((r) => r.playerId === 'p3')!.coins).toBe(-1)
  })

  it('todo mundo empatado na mesma distância: net zero pra todos (não dá +1 e -1 pro mesmo grupo)', () => {
    const results = rankRoundClosestFarthest(['p1', 'p2', 'p3'], { p1: 90, p2: 90, p3: 90 }, 100)
    expect(results.every((r) => r.coins === 0)).toBe(true)
  })

  it('quem não enviou palpite fica com 0 e não entra no cálculo de mín/máx dos outros', () => {
    const results = rankRoundClosestFarthest(['p1', 'p2', 'p3'], { p1: 99, p2: 50 }, 100)
    const p3 = results.find((r) => r.playerId === 'p3')!
    expect(p3.guess).toBeNull()
    expect(p3.coins).toBe(0)
    expect(results.find((r) => r.playerId === 'p1')!.coins).toBe(1)
    expect(results.find((r) => r.playerId === 'p2')!.coins).toBe(-1)
  })
})

describe('quem-sabe-mais — regra "mais perto/mais longe" (integração)', () => {
  let roomId: string | null = null
  afterEach(async () => {
    if (roomId) await cleanupTestRoom(roomId)
    roomId = null
  })

  it('setup(): qsmScoringMode default é "coins", aceita "closest-farthest", normaliza lixo pra "coins"', async () => {
    const { room: roomA, players: playersA } = await createTestRoom(['Ana', 'Bia'])
    const gameA = await startGame(roomA.code, playersA[0].id, { modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1 })
    const snapA = (await prisma.game.findUnique({ where: { id: gameA.id } }))!.configSnap as Record<string, unknown>
    expect(snapA.qsmScoringMode).toBe('coins')
    await cleanupTestRoom(roomA.id)

    const { room: roomB, players: playersB } = await createTestRoom(['Ana', 'Bia'])
    const gameB = await startGame(roomB.code, playersB[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1, qsmScoringMode: 'closest-farthest',
    })
    const snapB = (await prisma.game.findUnique({ where: { id: gameB.id } }))!.configSnap as Record<string, unknown>
    expect(snapB.qsmScoringMode).toBe('closest-farthest')
    await cleanupTestRoom(roomB.id)

    const { room: roomC, players: playersC } = await createTestRoom(['Ana', 'Bia'])
    roomId = roomC.id
    const gameC = await startGame(roomC.code, playersC[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1, qsmScoringMode: 'nonsense',
    })
    const snapC = (await prisma.game.findUnique({ where: { id: gameC.id } }))!.configSnap as Record<string, unknown>
    expect(snapC.qsmScoringMode).toBe('coins')
  })

  it('última rodada vai direto pra roundReveal (nunca betting) quando a regra é closest-farthest', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 1, qsmScoringMode: 'closest-farthest',
    })

    const answer = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer - 1)
    await submitGuess(game.id, players[1].id, answer - 2)
    const r = await submitGuess(game.id, players[2].id, answer - 3)
    expect(r.phaseChanged).toBe('roundReveal')
    expect(r.phaseChanged).not.toBe('betting')

    const state = await prisma.game.findUnique({ where: { id: game.id } })
    expect(state?.phase).toBe('roundReveal')
  })

  it('closeRound acumula deltas +1/0/-1 em qsmPlayerCoins ao longo de múltiplas rodadas, podendo ficar negativo', async () => {
    const { room, players } = await createTestRoom(['Ana', 'Bia', 'Caio'])
    roomId = room.id
    const game = await startGame(room.code, players[0].id, {
      modeId: 'quem-sabe-mais', contentSource: 'library', rounds: 2, qsmScoringMode: 'closest-farthest',
    })

    // Rodada 1: Ana mais perto (+1), Bia meio-termo (0), Caio mais longe (-1).
    const answer1 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer1 - 1)
    await submitGuess(game.id, players[1].id, answer1 - 5)
    const r1 = await submitGuess(game.id, players[2].id, answer1 + 999)
    expect(r1.phaseChanged).toBe('roundReveal')

    const midGame = await prisma.game.findUnique({ where: { id: game.id } })
    const midCoins = (midGame!.configSnap as Record<string, unknown>).qsmPlayerCoins as Record<string, number>
    expect(midCoins[players[0].id]).toBe(1)
    expect(midCoins[players[1].id]).toBe(0)
    expect(midCoins[players[2].id]).toBe(-1)

    const midPhase = await revealRoundToEnd(game.id, players[0].id)
    expect(midPhase).toBe('answering')

    // Rodada 2 (também última, mas closest-farthest não passa por betting):
    // Caio agora mais perto, Ana mais longe.
    const answer2 = await currentAnswer(game.id)
    await submitGuess(game.id, players[0].id, answer2 + 999)
    await submitGuess(game.id, players[1].id, answer2 - 5)
    const r2 = await submitGuess(game.id, players[2].id, answer2 - 1)
    expect(r2.phaseChanged).toBe('roundReveal')

    const finalGame = await prisma.game.findUnique({ where: { id: game.id } })
    const finalCoins = (finalGame!.configSnap as Record<string, unknown>).qsmPlayerCoins as Record<string, number>
    expect(finalCoins[players[0].id]).toBe(0) // 1 - 1
    expect(finalCoins[players[1].id]).toBe(0) // 0 + 0
    expect(finalCoins[players[2].id]).toBe(0) // -1 + 1
  })
})
