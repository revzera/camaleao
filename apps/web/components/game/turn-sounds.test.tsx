// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { GameState } from './game-types'
import { useTurnSounds } from './turn-sounds'

const base = { id: 'g', modeId: 'word-hint', phase: 'voting', clues: [], answers: [], votedPlayerIds: [], answeredPlayerIds: [], votingRound: 0 }
type Patch = Record<string, unknown>

/** Passa a partida por uma sequência de fotos e devolve o que tocou. */
function heard(steps: Patch[], who: { meId?: string; shared: boolean } = { meId: 'a', shared: true }) {
  const play = vi.fn()
  const of = (p: Patch) => ({ ...base, ...p }) as unknown as GameState
  const { rerender } = renderHook(({ game }) => useTurnSounds(game, play, who), { initialProps: { game: of(steps[0]) } })
  for (const step of steps.slice(1)) rerender({ game: of(step) })
  return play.mock.calls.map((c) => c[0])
}

describe('retorno de cada jogada', () => {
  it('toca uma vez a cada voto novo, e nada pra quem abriu a tela no meio', () => {
    expect(heard([{ votedPlayerIds: ['b'] }, { votedPlayerIds: ['b'] }, { votedPlayerIds: ['a', 'b'] }, { votedPlayerIds: ['a', 'b'] }])).toEqual(['urna'])
  })

  it('quem não toca pra mesa só ouve a confirmação do próprio voto', () => {
    const votes = [{}, { votedPlayerIds: ['b'] }, { votedPlayerIds: ['b', 'c'] }, { votedPlayerIds: ['a', 'b', 'c'] }]
    expect(heard(votes, { meId: 'a', shared: false })).toEqual(['urna'])
    expect(heard(votes, { shared: true })).toHaveLength(3)
  })

  it('revota, fase nova e quem sai não disparam som', () => {
    expect(heard([
      { votedPlayerIds: ['a', 'b'] },
      { votedPlayerIds: ['a'] },
      { votedPlayerIds: ['c'], votingRound: 1 },
      { phase: 'reveal', votedPlayerIds: ['a', 'b', 'c'], votingRound: 1 },
    ])).toEqual([])
  })

  it('cada jogo tem o som da sua ação', () => {
    const step = (phase: string, key: string, field: string, rest: Patch = {}) =>
      heard([{ phase, [key]: { moment: '1', [field]: [], ...rest } }, { phase, [key]: { moment: '1', [field]: ['b'], ...rest } }])
    expect(step('cardVoting', 'onca', 'votedPlayerIds')).toEqual(['entrega'])
    expect(step('answering', 'fiada', 'doneIds')).toEqual(['lapis'])
    expect(step('cardVoting', 'fiada', 'doneIds')).toEqual(['urna'])
    expect(step('medidaGuess', 'medida', 'confirmedIds')).toEqual(['catraca'])
    expect(step('rankWrite', 'rank', 'sentIds')).toEqual(['lapis'])
    expect(step('rankOrder', 'rank', 'sentIds')).toEqual(['empilha'])
    const guess = (text: string | null) => heard([
      { phase: 'clueGuessing', pistas: { cardNumber: 1, clues: [1], guesses: [] } },
      { phase: 'clueGuessing', pistas: { cardNumber: 1, clues: [1], guesses: [{ playerId: 'b', text }] } },
    ])
    expect([guess('Goku'), guess(null)]).toEqual([['chute'], ['tique']])
  })

  it('Quem Sou Eu: palpite certo e errado soam diferente, e na TV quem toca é a cena', () => {
    const at = (attempts: Patch, solved: Patch[] = []) => ({ modeId: 'who-am-i', phase: 'discussion', whoAmI: { attempts, solved, playerIds: ['a', 'b'], assign: null } })
    const steps = [at({}), at({ b: 1 }), at({ b: 2 }, [{ playerId: 'b' }])]
    expect(heard(steps)).toEqual(['errou', 'testa'])
    expect(heard(steps, { shared: true })).toEqual([])
  })
})
