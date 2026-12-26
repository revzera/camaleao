import { afterEach, describe, expect, it, vi } from 'vitest'

const { row } = vi.hoisted(() => ({ row: { current: null as unknown } }))
vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    game: { findUnique: async () => row.current },
    vote: { findMany: async () => [] },
    answer: { findMany: async () => [] },
    assignment: { count: async () => 3 },
  },
}))

import { quemSabeMaisMode } from '../modes/quem-sabe-mais'
import type { ModeActionContext } from '../types'
import { getPublicGameState } from './index'

const SECRET = 7331
const ids = ['p0', 'p1', 'p2']
const players = ids.map((id, i) => ({ id, nick: ['Ana', 'Bia', 'Caio'][i], color: '#111', isHost: i === 0, connected: true }))

/** Joga o modo de verdade, com o estado na memória no lugar do banco. */
function match(rounds: number) {
  const game = {
    id: 'g', modeId: 'quem-sabe-mais', phase: 'answering', result: null, clues: [] as unknown[],
    room: { hostPlayerId: 'p0', config: {}, players, games: [{ id: 'g' }] },
    configSnap: {
      turnOrder: ids, qsmRoundQuestions: Array.from({ length: rounds }, (_, i) => ({ id: `q${i}`, question: `Pergunta ${i}`, unit: 'km', answer: SECRET })),
      qsmRoundCount: rounds, qsmScoringMode: 'coins', qsmCurrentRoundIndex: 0, qsmPlayerCoins: { p0: 3, p1: 3, p2: 3 }, qsmPendingGuesses: {}, qsmPendingBets: {},
      qsmCurrentAnswer: SECRET, qsmRoundHistory: [], qsmDepartedPlayerIds: [], qsmRevealStartIndex: 0, qsmRevealOrder: null, qsmRevealStep: 0, qsmCurrentRoundResult: null,
    } as Record<string, unknown>,
  }
  row.current = game
  return {
    state: async () => (await getPublicGameState('g'))!,
    play: (action: string, playerId: string, args: Record<string, unknown> = {}) => quemSabeMaisMode.actions![action]({
      gameId: 'g', phase: game.phase, snap: game.configSnap, playerId, args,
      findAssignment: async () => ({ playerId, role: 'player', isDealer: false, secret: {} }),
      updateSnap: async (patch: Record<string, unknown>) => { game.configSnap = { ...game.configSnap, ...patch } },
      updatePhase: async (phase: string) => { game.phase = phase },
    } as unknown as ModeActionContext),
  }
}
afterEach(() => { row.current = null })

describe('estado público do Quem Sabe Mais?', () => {
  it('palpite, moedas, colocação e "passou" só saem junto com a resposta', async () => {
    const { play, state } = match(2)
    await play('submitGuess', 'p0', { value: 7000 })
    await play('submitGuess', 'p1', { value: 8888 })
    expect((await state()).qsmAnsweredPlayerIds).toEqual(['p0', 'p1'])
    expect(JSON.stringify(await state())).not.toMatch(/7000|8888|7331/)
    await play('submitGuess', 'p2', { value: 7300 })

    for (let step = 0; step < ids.length; step++) {
      const now = await state()
      expect(now.phase).toBe('roundReveal')
      expect(now.qsmCurrentRoundResult!.playerResults).toEqual(ids.map((playerId, i) => ({
        playerId, guess: i < step ? [7000, 8888, 7300][i] : null, qualified: null, place: null, coins: null,
      })))
      expect(now.qsmPlayerCoins).toEqual({ p0: 3, p1: 3, p2: 3 })
      expect(JSON.stringify(now)).not.toContain(String(SECRET))
      await play('advanceReveal', 'p0')
    }
    const open = await state()
    expect(open.qsmCurrentRoundResult).toMatchObject({ answer: SECRET, playerResults: [{ place: 2, coins: 3 }, { qualified: false, coins: 0 }, { place: 1, coins: 5 }] })
    expect(open.qsmPlayerCoins).toEqual({ p0: 6, p1: 3, p2: 8 })
  })

  it('na aposta sai quem apostou, nunca em quem nem quanto, até a resposta', async () => {
    const { play, state } = match(1)
    for (const [i, id] of ids.entries()) await play('submitGuess', id, { value: [7000, 8888, 7300][i] })
    await play('submitBet', 'p0', { targetPlayerId: 'p2', amount: 2 })
    const betting = await state()
    expect(betting.phase).toBe('betting')
    expect(betting.qsmBettedPlayerIds).toEqual(['p0'])
    expect(JSON.stringify(betting)).not.toMatch(/targetPlayerId|amount|7331/)

    await play('submitBet', 'p1', { targetPlayerId: 'p1', amount: 3 })
    await play('submitBet', 'p2', { targetPlayerId: 'p2', amount: 0 })
    const closed = await state()
    expect(closed.qsmCurrentRoundResult!.bets).toBeNull()
    expect(closed.qsmPlayerCoins).toEqual({ p0: 3, p1: 3, p2: 3 })
    for (let i = 0; i < ids.length; i++) await play('advanceReveal', 'p0')
    const open = await state()
    expect(open.qsmCurrentRoundResult!.bets).toHaveLength(3)
    expect(open.qsmPlayerCoins).toEqual({ p0: 8, p1: 0, p2: 8 })
  })
})
