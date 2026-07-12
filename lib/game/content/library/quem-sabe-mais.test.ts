import { describe, it, expect } from 'vitest'
import { quemSabeMaisLibrary, quemSabeMaisCategories, drawQuestions } from './quem-sabe-mais'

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

describe('drawQuestions', () => {
  it('retorna a quantidade pedida', () => {
    const result = drawQuestions(5)
    expect(result).toHaveLength(5)
  })

  it('nunca retorna perguntas duplicadas dentro de um sorteio', () => {
    const result = drawQuestions(quemSabeMaisLibrary.length)
    const ids = result.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('respeita excludeIds', () => {
    const excludeIds = [quemSabeMaisLibrary[0].id, quemSabeMaisLibrary[1].id]
    const result = drawQuestions(quemSabeMaisLibrary.length - 2, excludeIds)
    for (const q of result) {
      expect(excludeIds).not.toContain(q.id)
    }
  })

  it('lança erro se count exceder o tamanho da biblioteca', () => {
    expect(() => drawQuestions(quemSabeMaisLibrary.length + 1)).toThrow()
  })

  it('lança erro se count exceder o tamanho disponível após excludeIds', () => {
    const excludeIds = quemSabeMaisLibrary.slice(0, 5).map((q) => q.id)
    expect(() => drawQuestions(quemSabeMaisLibrary.length - 4, excludeIds)).toThrow()
  })

  it('sem usageCounts, comportamento é o shuffle uniforme de sempre (não quebrou nada)', () => {
    const result = drawQuestions(quemSabeMaisLibrary.length)
    expect(new Set(result.map((q) => q.id)).size).toBe(quemSabeMaisLibrary.length)
  })

  it('sorteio ponderado favorece pergunta menos usada globalmente, sem excluir a mais usada', () => {
    const heavy = quemSabeMaisLibrary[0].id
    const fresh = quemSabeMaisLibrary[1].id
    const usageCounts = { [heavy]: 200 } // fresh nunca apareceu (0 implícito)

    let freshCount = 0
    let heavyCount = 0
    const iterations = 200
    for (let i = 0; i < iterations; i++) {
      const [picked] = drawQuestions(1, quemSabeMaisLibrary.filter((q) => q.id !== heavy && q.id !== fresh).map((q) => q.id), usageCounts)
      if (picked.id === fresh) freshCount++
      if (picked.id === heavy) heavyCount++
    }

    // Não é exclusão — a mais usada ainda pode sair, só bem mais raro.
    expect(freshCount).toBeGreaterThan(heavyCount * 5)
  })

  it('filtra por categoria quando informada', () => {
    const category = quemSabeMaisCategories[0]
    const poolSize = quemSabeMaisLibrary.filter((q) => q.category === category).length
    const result = drawQuestions(poolSize, [], {}, category)
    expect(result.every((q) => q.category === category)).toBe(true)
  })

  it('lança erro se count exceder o disponível NAQUELA categoria, mesmo com biblioteca inteira maior', () => {
    const category = quemSabeMaisCategories[0]
    const poolSize = quemSabeMaisLibrary.filter((q) => q.category === category).length
    expect(() => drawQuestions(poolSize + 1, [], {}, category)).toThrow()
  })
})

describe('quemSabeMaisCategories', () => {
  it('lista todas as categorias reais, sem duplicar', () => {
    const real = new Set(quemSabeMaisLibrary.map((q) => q.category))
    expect(new Set(quemSabeMaisCategories)).toEqual(real)
    expect(quemSabeMaisCategories.length).toBe(new Set(quemSabeMaisCategories).size)
  })
})
