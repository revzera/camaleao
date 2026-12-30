import { describe, expect, it } from 'vitest'
import { RANK_SIZE, RANK_TEXT_MAX } from '../../modes/ranking-maluco-rules'
import { slugId } from '../draw'
import { rankQuestions } from './ranking-maluco'

describe('perguntas do Ranking Maluco', () => {
  it('tem pra várias partidas, sem repetir', () => {
    expect(rankQuestions.length).toBeGreaterThanOrEqual(50)
    expect(new Set(rankQuestions.map((q) => q.id)).size).toBe(rankQuestions.length)
  })
  it.each(rankQuestions.map((q) => [q.text, q] as const))('%s', (_, q) => {
    expect(q.text.split('{nome}')).toHaveLength(2)
    expect(q.text).toMatch(/\?$/)
    // "de você" e "pra você" servem; "do {nome}" escolheria um gênero.
    expect(q.text).not.toMatch(/(^|\s)(do|da|no|na|o|a) \{nome\}/i)
    expect(q.text.length).toBeLessThanOrEqual(62)
    for (const edge of [q.top, q.bottom]) expect(edge.length, edge).toBeLessThanOrEqual(28)
    expect(q.items.length).toBeGreaterThan(RANK_SIZE)
    expect(new Set(q.items.map(slugId)).size).toBe(q.items.length)
    for (const item of q.items) {
      expect(item.length, item).toBeLessThanOrEqual(RANK_TEXT_MAX)
      expect(item).toBe(item.trim())
    }
  })
})
