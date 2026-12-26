import { describe, expect, it } from 'vitest'
import { ruleNote, sideGroups } from './groups'

const say = (...values: string[]) => values.map((value, i) => ({ playerId: `p${i}`, nick: `N${i}`, value }))

describe('grupos fora do que valeu', () => {
  it('acha os iguais que sobraram, com erro de digitação, sem contar em branco', () => {
    const answers = say('Pizza', 'Sushi', 'pizza', 'sushii', 'Pizza', '', '')
    const sides = sideGroups(answers, ['p0', 'p2', 'p4'], 'free')
    expect(sides.map((g) => g.map((a) => a.playerId))).toEqual([['p1', 'p3']])
    expect(ruleNote({ matchedIds: ['p0', 'p2', 'p4'], pointsAwarded: 5 }, sides)).toBe('Só vale o maior grupo do time')
  })
  it('empate, ninguém sobrando e time que precisava bater inteiro', () => {
    const sides = sideGroups(say('Pizza', 'Sushi', 'Pizza', 'Sushi'), ['p0', 'p2'], 'free')
    expect(ruleNote({ matchedIds: ['p0', 'p2'], pointsAwarded: 5 }, sides)).toMatch('Deu empate')
    expect(ruleNote({ matchedIds: ['p0', 'p2'], pointsAwarded: 5 }, [])).toBeNull()
    expect(ruleNote({ matchedIds: ['p0', 'p2'], pointsAwarded: 0 }, [])).toBe('Só vale se o time todo combinar')
    expect(ruleNote({ matchedIds: [], pointsAwarded: 0 }, sides)).toBeNull()
  })
  it('colega com nome parecido não é a mesma pessoa', () => {
    expect(sideGroups(say('Mariana', 'Mariane'), [], 'player')).toEqual([])
  })
})
