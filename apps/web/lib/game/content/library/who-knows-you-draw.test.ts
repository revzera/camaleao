import { describe, it, expect } from 'vitest'
import { whoKnowsYouLibrary, drawQuestions } from './who-knows-you'

describe('drawQuestions', () => {
  it('não tem ids duplicados na biblioteca inteira', () => {
    const ids = whoKnowsYouLibrary.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('respeita excludeIds quando ainda sobra opção suficiente', () => {
    const leves = whoKnowsYouLibrary.filter((q) => q.intensity === 'leve')
    const excludeIds = leves.slice(0, leves.length - 3).map((q) => q.id)
    for (let i = 0; i < 20; i++) {
      const drawn = drawQuestions(3, ['leve'], excludeIds)
      for (const q of drawn) expect(excludeIds).not.toContain(q.id)
    }
  })

  it('nunca trava: se excludeIds cobre o pool inteiro, completa com o que sobrar (repetição inevitável)', () => {
    const leves = whoKnowsYouLibrary.filter((q) => q.intensity === 'leve')
    const excludeIds = leves.map((q) => q.id)
    let drawn: ReturnType<typeof drawQuestions> = []
    expect(() => {
      drawn = drawQuestions(5, ['leve'], excludeIds)
    }).not.toThrow()
    expect(drawn).toHaveLength(5)
  })

  it('sorteio ponderado favorece pergunta menos usada globalmente, sem excluir a mais usada', () => {
    const leves = whoKnowsYouLibrary.filter((q) => q.intensity === 'leve')
    const heavy = leves[0].id
    const fresh = leves[1].id
    const usageCounts = { [heavy]: 200 }
    const excludeIds = leves.slice(2).map((q) => q.id)

    let freshCount = 0
    let heavyCount = 0
    const iterations = 200
    for (let i = 0; i < iterations; i++) {
      const drawn = drawQuestions(1, ['leve'], excludeIds, usageCounts)
      const id = drawn[0].id
      if (id === fresh) freshCount++
      if (id === heavy) heavyCount++
    }

    expect(freshCount).toBeGreaterThan(heavyCount * 5)
  })

  it('nunca repete a mesma pergunta dentro do mesmo sorteio', () => {
    for (let i = 0; i < 20; i++) {
      const drawn = drawQuestions(10, ['leve'])
      const ids = drawn.map((q) => q.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})
