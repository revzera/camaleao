import { describe, it, expect } from 'vitest'
import { quemSabeMaisLibrary, drawQuestions } from './quem-sabe-mais'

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
})
