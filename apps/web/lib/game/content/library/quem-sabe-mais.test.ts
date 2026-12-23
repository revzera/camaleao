import { describe, it, expect } from 'vitest'
import { modesMeta } from '../../modes/meta'
import { quemSabeMaisLibrary, quemSabeMaisCategories } from './quem-sabe-mais'

describe('quemSabeMaisLibrary', () => {
  it('tem pelo menos 30 perguntas', () => {
    expect(quemSabeMaisLibrary.length).toBeGreaterThanOrEqual(30)
  })

  it('toda pergunta tem answer positivo e sensato', () => {
    for (const q of quemSabeMaisLibrary) {
      expect(q.answer).toBeGreaterThan(0)
      expect(Number.isFinite(q.answer)).toBe(true)
    }
  })

  it('toda pergunta tem campos obrigatórios preenchidos', () => {
    for (const q of quemSabeMaisLibrary) {
      expect(q.id.length).toBeGreaterThan(0)
      expect(q.question.length).toBeGreaterThan(0)
      expect(q.category.length).toBeGreaterThan(0)
      expect(q.source.startsWith('http')).toBe(true)
      expect(q.verifiedAt.length).toBeGreaterThan(0)
    }
  })

  it('não tem ids duplicados', () => {
    const ids = quemSabeMaisLibrary.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('temas no lobby', () => {
  it('a contagem de cada tema bate com a biblioteca', () => {
    const themes = modesMeta.find((m) => m.id === 'quem-sabe-mais')!.categories!.filter((c) => c.value)
    expect(themes.map((c) => c.value).sort()).toEqual([...quemSabeMaisCategories].sort())
    for (const t of themes) {
      expect(t.count, t.label).toBe(quemSabeMaisLibrary.filter((q) => q.category === t.value).length)
    }
  })
})
