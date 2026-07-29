import { describe, it, expect } from 'vitest'
import { top10Library, drawTop10List } from './top10'

describe('drawTop10List', () => {
  it('respeita excludeIds quando ainda sobra opção', () => {
    const category = top10Library[0].category
    const pool = top10Library.filter((l) => l.category === category)
    if (pool.length < 2) return // categoria com 1 lista só não dá pra testar exclusão
    const excludeIds = pool.slice(0, pool.length - 1).map((l) => l.id)
    for (let i = 0; i < 20; i++) {
      const picked = drawTop10List(category, undefined, excludeIds)
      expect(excludeIds).not.toContain(picked.id)
    }
  })

  it('nunca trava: se excludeIds cobre a categoria inteira, cai de volta pro pool cheio', () => {
    const category = top10Library[0].category
    const pool = top10Library.filter((l) => l.category === category)
    const excludeIds = pool.map((l) => l.id)
    expect(() => drawTop10List(category, undefined, excludeIds)).not.toThrow()
  })

  it('sorteio ponderado favorece lista menos usada globalmente, sem excluir a mais usada', () => {
    // Usa a biblioteca inteira (sem filtro de categoria) pra garantir pool grande o bastante.
    const heavy = top10Library[0].id
    const fresh = top10Library[1].id
    const usageCounts = { [heavy]: 200 }
    const excludeIds = top10Library.slice(2).map((l) => l.id)

    let freshCount = 0
    let heavyCount = 0
    const iterations = 200
    for (let i = 0; i < iterations; i++) {
      const picked = drawTop10List(undefined, undefined, excludeIds, usageCounts)
      if (picked.id === fresh) freshCount++
      if (picked.id === heavy) heavyCount++
    }

    expect(freshCount).toBeGreaterThan(heavyCount * 5)
  })

  it('filtra por categoria quando informada', () => {
    const category = top10Library[0].category
    for (let i = 0; i < 20; i++) {
      expect(drawTop10List(category, undefined).category).toBe(category)
    }
  })

  it('respeita excludedCategories', () => {
    const excluded = top10Library[0].category
    for (let i = 0; i < 20; i++) {
      expect(drawTop10List(undefined, [excluded]).category).not.toBe(excluded)
    }
  })
})
