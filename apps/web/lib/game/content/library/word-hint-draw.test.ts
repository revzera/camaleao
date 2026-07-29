import { describe, it, expect } from 'vitest'
import { wordHintLibrary, wordHintEntryId, drawEntry } from './word-hint'

describe('wordHintEntryId', () => {
  it('não tem ids duplicados na biblioteca inteira', () => {
    const ids = wordHintLibrary.map(wordHintEntryId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('é estável (mesma entrada sempre gera o mesmo id)', () => {
    const entry = wordHintLibrary[0]
    expect(wordHintEntryId(entry)).toBe(wordHintEntryId(entry))
  })
})

describe('drawEntry', () => {
  it('respeita excludeIds quando ainda sobra opção', () => {
    const category = wordHintLibrary[0].category
    const pool = wordHintLibrary.filter((e) => e.category === category)
    const excludeIds = pool.slice(0, pool.length - 1).map(wordHintEntryId)
    for (let i = 0; i < 20; i++) {
      const picked = drawEntry(category, excludeIds)
      expect(excludeIds).not.toContain(wordHintEntryId(picked))
    }
  })

  it('nunca trava: se excludeIds cobre a categoria inteira, cai de volta pro pool cheio', () => {
    const category = wordHintLibrary[0].category
    const pool = wordHintLibrary.filter((e) => e.category === category)
    const excludeIds = pool.map(wordHintEntryId)
    expect(() => drawEntry(category, excludeIds)).not.toThrow()
  })

  it('sorteio ponderado favorece entrada menos usada globalmente, sem excluir a mais usada', () => {
    const category = wordHintLibrary[0].category
    const pool = wordHintLibrary.filter((e) => e.category === category)
    const heavy = wordHintEntryId(pool[0])
    const fresh = wordHintEntryId(pool[1])
    const usageCounts = { [heavy]: 200 }
    const excludeIds = pool.slice(2).map(wordHintEntryId)

    let freshCount = 0
    let heavyCount = 0
    const iterations = 200
    for (let i = 0; i < iterations; i++) {
      const picked = drawEntry(category, excludeIds, usageCounts)
      const id = wordHintEntryId(picked)
      if (id === fresh) freshCount++
      if (id === heavy) heavyCount++
    }

    expect(freshCount).toBeGreaterThan(heavyCount * 5)
  })

  it('filtra por categoria quando informada', () => {
    const category = wordHintLibrary[0].category
    for (let i = 0; i < 20; i++) {
      expect(drawEntry(category).category).toBe(category)
    }
  })
})
