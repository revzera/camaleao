import { describe, expect, it } from 'vitest'
import { medidaIdeas, medidaPairs } from './na-medida'

describe('réguas do Na Medida', () => {
  it('tem pelo menos 150, sem id, lado ou par repetido', () => {
    expect(medidaPairs.length).toBeGreaterThanOrEqual(150)
    expect(new Set(medidaPairs.map((p) => p.id)).size).toBe(medidaPairs.length)
    const sides = medidaPairs.flatMap((p) => [p.left, p.right].map((s) => s.toLowerCase()))
    expect(sides.filter((s, i) => sides.indexOf(s) !== i)).toEqual([])
  })

  it('cada lado cabe em 24 letras, sem ponto nem espaço sobrando', () => {
    for (const { left, right } of medidaPairs) {
      for (const side of [left, right]) {
        expect(side.length, side).toBeLessThanOrEqual(24)
        expect(side, side).toMatch(/^\p{Lu}.*[\p{L}\d]$/u)
        expect(side).toBe(side.trim())
      }
    }
  })
})

describe('assuntos do Na Medida', () => {
  it('tem pra mais de uma partida cheia com trocas, sem repetir', () => {
    expect(medidaIdeas.length).toBeGreaterThanOrEqual(64)
    expect(new Set(medidaIdeas.map((p) => p.id)).size).toBe(medidaIdeas.length)
  })
  it('a régua é sempre a mesma, e o assunto cabe numa linha', () => {
    for (const { left, right, idea } of medidaIdeas) {
      expect([left, right]).toEqual(['Péssimo', 'Perfeito'])
      expect(idea!.length, idea).toBeLessThanOrEqual(32)
      expect(idea).toBe(idea!.trim())
    }
  })
})
