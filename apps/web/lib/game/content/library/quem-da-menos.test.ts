import { describe, expect, it } from 'vitest'
import { leilaoWords, wordsOf } from './quem-da-menos'

describe('palavras do Quem Dá Menos', () => {
  it('cada pacote rende várias partidas, sem repetir', () => {
    for (const pack of ['dia', 'brasil', 'dificil'] as const) expect(wordsOf(pack).length).toBeGreaterThanOrEqual(55)
    expect(new Set(leilaoWords.map((w) => w.id)).size).toBe(leilaoWords.length)
  })
  it('são uma palavra só, e cabem na carta', () => {
    for (const { text } of leilaoWords) {
      expect(text).not.toMatch(/\s/)
      expect(text.length, text).toBeLessThanOrEqual(15)
    }
  })
})
