import { describe, it, expect } from 'vitest'
import { normalize } from '../fuzzy-match'
import { pistasCards } from '.'

/** Palavras soltas da resposta que, sozinhas, já entregariam a carta. */
const names = (c: (typeof pistasCards)[number]) => [c.answer, ...c.aliases].map((n) => normalize(n.replace(/-/g, ' ')))

it('ids únicos', () => {
  expect(new Set(pistasCards.map((c) => c.id)).size).toBe(pistasCards.length)
})

describe.each(pistasCards.map((c) => [c.id, c] as const))('%s', (_, card) => {
  it('tem 13 pistas diferentes: 4 difíceis, 5 médias e 4 fáceis', () => {
    expect(new Set(card.clues.map((c) => normalize(c.text))).size).toBe(13)
    const count = (level: string) => card.clues.filter((c) => c.level === level).length
    expect([count('dificil'), count('media'), count('facil')]).toEqual([4, 5, 4])
  })
  it('nenhuma pista diz a resposta', () => {
    for (const { text } of card.clues) {
      const clue = ` ${normalize(text.replace(/-/g, ' '))} `
      for (const name of names(card)) expect(clue, text).not.toContain(` ${name} `)
    }
  })
  it('toda pista tem fonte e cabe na tela', () => {
    for (const { source, text } of card.clues) {
      expect(source).toMatch(/^https:\/\//)
      expect(text.length, text).toBeLessThanOrEqual(110)
    }
  })
})
