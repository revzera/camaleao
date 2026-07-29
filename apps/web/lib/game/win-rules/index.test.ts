import { describe, it, expect } from 'vitest'
import { topVoted, resolveWinRule } from './index'
import type { OutcomeContext, RoleAssignment } from '../types'

function assignments(impostorId: string, civilianIds: string[]): RoleAssignment[] {
  return [
    { playerId: impostorId, role: 'impostor', isDealer: false, secret: {} },
    ...civilianIds.map((id) => ({ playerId: id, role: 'civilian' as const, isDealer: false, secret: {} })),
  ]
}

function baseCtx(overrides: Partial<OutcomeContext>): OutcomeContext {
  return {
    assignments: assignments('impostor', ['civ1', 'civ2', 'civ3']),
    votes: [],
    winRuleId: 'IMPOSTOR_VOTED_LOSES',
    config: {},
    ...overrides,
  }
}

describe('topVoted', () => {
  it('retorna quem recebeu mais votos', () => {
    const votes = [
      { voterId: 'a', targetId: 'x' },
      { voterId: 'b', targetId: 'x' },
      { voterId: 'c', targetId: 'y' },
    ]
    expect(topVoted(votes)).toBe('x')
  })

  it('retorna null em caso de empate', () => {
    const votes = [
      { voterId: 'a', targetId: 'x' },
      { voterId: 'b', targetId: 'y' },
    ]
    expect(topVoted(votes)).toBeNull()
  })

  it('retorna null sem nenhum voto', () => {
    expect(topVoted([])).toBeNull()
  })
})

describe('resolveWinRule: IMPOSTOR_VOTED_LOSES (regra A)', () => {
  it('civis vencem quando o impostor é o mais votado', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_VOTED_LOSES',
      votes: [
        { voterId: 'civ1', targetId: 'impostor' },
        { voterId: 'civ2', targetId: 'impostor' },
        { voterId: 'civ3', targetId: 'civ1' },
      ],
    })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('civilian')
    expect(result.eliminatedId).toBe('impostor')
  })

  it('impostor vence quando não é o mais votado', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_VOTED_LOSES',
      votes: [
        { voterId: 'civ1', targetId: 'civ2' },
        { voterId: 'civ2', targetId: 'civ2' },
        { voterId: 'civ3', targetId: 'impostor' },
      ],
    })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('impostor')
    expect(result.eliminatedId).toBe('civ2')
  })

  it('impostor vence em caso de empate na votação (ninguém eliminado)', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_VOTED_LOSES',
      votes: [
        { voterId: 'civ1', targetId: 'impostor' },
        { voterId: 'civ2', targetId: 'civ1' },
      ],
    })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('impostor')
    expect(result.eliminatedId).toBeNull()
  })
})

describe('resolveWinRule: IMPOSTOR_VOTED_BUT_GUESSES_WINS (regra B)', () => {
  const votesCatchImpostor = [
    { voterId: 'civ1', targetId: 'impostor' },
    { voterId: 'civ2', targetId: 'impostor' },
  ]

  it('impostor pego mas acerta o palpite: impostor vence', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      votes: votesCatchImpostor,
      impostorGuess: 'Sabrina Carpenter',
      config: { correctGuess: 'sabrina carpenter' },
    })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('impostor')
  })

  it('impostor pego e erra o palpite: civis vencem', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      votes: votesCatchImpostor,
      impostorGuess: 'Chute errado',
      config: { correctGuess: 'sabrina carpenter' },
    })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('civilian')
  })

  it('impostor não pego: impostor vence direto, sem depender de palpite', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      votes: [{ voterId: 'civ1', targetId: 'civ2' }],
    })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('impostor')
  })
})

describe('resolveWinRule: IMPOSTOR_NOT_VOTED_WINS (regra C)', () => {
  it('impostor vence quando passa batido (não é o mais votado)', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_NOT_VOTED_WINS',
      votes: [{ voterId: 'civ1', targetId: 'civ2' }],
    })
    expect(resolveWinRule(ctx).winner).toBe('impostor')
  })

  it('civis vencem quando o impostor é pego', () => {
    const ctx = baseCtx({
      winRuleId: 'IMPOSTOR_NOT_VOTED_WINS',
      votes: [
        { voterId: 'civ1', targetId: 'impostor' },
        { voterId: 'civ2', targetId: 'impostor' },
      ],
    })
    expect(resolveWinRule(ctx).winner).toBe('civilian')
  })
})

describe('resolveWinRule: TIE_NO_ELIMINATION (regra D)', () => {
  it('empate sem eliminação: impostor vence, ninguém eliminado', () => {
    const ctx = baseCtx({
      winRuleId: 'TIE_NO_ELIMINATION',
      votes: [
        { voterId: 'civ1', targetId: 'impostor' },
        { voterId: 'civ2', targetId: 'civ1' },
      ],
    })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('impostor')
    expect(result.eliminatedId).toBeNull()
  })

  it('sem empate, resolve normalmente (impostor pego -> civis vencem)', () => {
    const ctx = baseCtx({
      winRuleId: 'TIE_NO_ELIMINATION',
      votes: [
        { voterId: 'civ1', targetId: 'impostor' },
        { voterId: 'civ2', targetId: 'impostor' },
      ],
    })
    expect(resolveWinRule(ctx).winner).toBe('civilian')
  })
})

describe('resolveWinRule: TIE_REVOTE', () => {
  it('sem votos decisivos (ainda empatado após o teto de revotos): impostor vence, ninguém eliminado', () => {
    const ctx = baseCtx({ winRuleId: 'TIE_REVOTE', votes: [] })
    const result = resolveWinRule(ctx)
    expect(result.winner).toBe('impostor')
    expect(result.eliminatedId).toBeNull()
  })

  // Regressão: essa regra já resolveu SEMPRE como "impostor vence" mesmo
  // quando o revoto teve um resultado claro — bug achado escrevendo este
  // teste (ver commit que corrige lib/game/win-rules/index.ts). O revoto em
  // si (repetir a votação enquanto empatar) é do engine; esta função só
  // decide o resultado final, e precisa olhar os votos de verdade quando eles
  // não empatam mais.
  it('com votos decisivos (revoto funcionou): resolve pelos votos reais, igual TIE_NO_ELIMINATION', () => {
    const ctxCaught = baseCtx({
      winRuleId: 'TIE_REVOTE',
      votes: [
        { voterId: 'civ1', targetId: 'impostor' },
        { voterId: 'civ2', targetId: 'impostor' },
      ],
    })
    const resultCaught = resolveWinRule(ctxCaught)
    expect(resultCaught.winner).toBe('civilian')
    expect(resultCaught.eliminatedId).toBe('impostor')

    const ctxNotCaught = baseCtx({
      winRuleId: 'TIE_REVOTE',
      votes: [
        { voterId: 'civ1', targetId: 'civ2' },
        { voterId: 'civ2', targetId: 'civ2' },
      ],
    })
    const resultNotCaught = resolveWinRule(ctxNotCaught)
    expect(resultNotCaught.winner).toBe('impostor')
    expect(resultNotCaught.eliminatedId).toBe('civ2')
  })
})

describe('resolveWinRule: regra desconhecida', () => {
  it('lança erro', () => {
    const ctx = baseCtx({ winRuleId: 'REGRA_INEXISTENTE' as OutcomeContext['winRuleId'] })
    expect(() => resolveWinRule(ctx)).toThrow(/Regra de vitória não encontrada/)
  })
})
