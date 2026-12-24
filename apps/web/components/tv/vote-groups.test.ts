import { describe, expect, it } from 'vitest'
import { fitGroups, voteGroups } from './vote-groups'

describe('voteGroups', () => {
  it('quem levou vem primeiro, mesmo empatado em votos com outra pessoa', () => {
    const groups = voteGroups({ a: 'x', b: 'y', c: 'z', d: 'z' }, ['y'])
    expect(groups.map((g) => g.targetId)).toEqual(['y', 'z', 'x'])
    expect(groups[1].voterIds).toEqual(['c', 'd'])
  })
})

describe('fitGroups', () => {
  const people = (n: number) => Array(n).fill('Fernandinho')
  it('pouca gente ganha a letra maior; mesa cheia encolhe', () => {
    const few = fitGroups([people(2), people(1)], 800, 440)
    const many = fitGroups([people(13), people(4), people(2), people(1)], 800, 440)
    expect(few.font).toBe(30)
    expect(many.font).toBeLessThan(few.font)
  })
  it('voto muito espalhado vira uma linha por pessoa', () => {
    expect(fitGroups(Array(20).fill(people(1)), 800, 440).inline).toBe(true)
  })
})
