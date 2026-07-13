import { describe, it, expect } from 'vitest'
import { hiddenNameLibrary, hiddenNameSetId, drawSet } from './hidden-name'

describe('hiddenNameSetId', () => {
  it('não tem ids duplicados na biblioteca inteira', () => {
    const ids = hiddenNameLibrary.map(hiddenNameSetId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('é estável (mesmo set sempre gera o mesmo id)', () => {
    const set = hiddenNameLibrary[0]
    expect(hiddenNameSetId(set)).toBe(hiddenNameSetId(set))
  })
})

describe('drawSet', () => {
  it('respeita excludeIds quando ainda sobra opção', () => {
    const category = hiddenNameLibrary[0].category
    const pool = hiddenNameLibrary.filter((e) => e.category === category)
    const excludeIds = pool.slice(0, pool.length - 1).map(hiddenNameSetId)
    for (let i = 0; i < 20; i++) {
      const picked = drawSet(category, excludeIds)
      expect(excludeIds).not.toContain(hiddenNameSetId(picked))
    }
  })

  it('nunca trava: se excludeIds cobre a categoria inteira, cai de volta pro pool cheio', () => {
    const category = hiddenNameLibrary[0].category
    const pool = hiddenNameLibrary.filter((e) => e.category === category)
    const excludeIds = pool.map(hiddenNameSetId)
    expect(() => drawSet(category, excludeIds)).not.toThrow()
  })

  it('sorteio ponderado favorece set menos usado globalmente, sem excluir o mais usado', () => {
    const category = hiddenNameLibrary[0].category
    const pool = hiddenNameLibrary.filter((e) => e.category === category)
    const heavy = hiddenNameSetId(pool[0])
    const fresh = hiddenNameSetId(pool[1])
    const usageCounts = { [heavy]: 200 }
    const excludeIds = pool.slice(2).map(hiddenNameSetId)

    let freshCount = 0
    let heavyCount = 0
    const iterations = 200
    for (let i = 0; i < iterations; i++) {
      const picked = drawSet(category, excludeIds, usageCounts)
      const id = hiddenNameSetId(picked)
      if (id === fresh) freshCount++
      if (id === heavy) heavyCount++
    }

    expect(freshCount).toBeGreaterThan(heavyCount * 5)
  })

  it('filtra por categoria quando informada', () => {
    const category = hiddenNameLibrary[0].category
    for (let i = 0; i < 20; i++) {
      expect(drawSet(category).category).toBe(category)
    }
  })
})
