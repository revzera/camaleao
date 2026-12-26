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

  it('não repete o mesmo enunciado', () => {
    const texts = quemSabeMaisLibrary.map((q) => q.question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim())
    expect(new Set(texts).size).toBe(texts.length)
  })

  it('tem uma pergunta só para cada fato que já apareceu repetido', () => {
    const facts = [
      /cópias.*GTA V/i,
      /cópias.*Minecraft/i,
      /bebê.*ossos/i,
      /tartaruga.*Jonathan/i,
      /ventosas/i,
      /maior pizza/i,
      /Muralha.*quantos anos/i,
      /distância.*Terra e o Sol/i,
      /área.*Saara/i,
      /quantas medalhas olímpicas Michael Phelps/i,
      /episódios.*Friends/i,
      /coração (de um adulto|humano).*bate/i,
      /assinantes (pagos )?a Netflix/i,
      /coração de um (beija-flor|colibri)/i,
      /espécies.*formigas/i,
      /quatrilhões de formigas/i,
    ]
    for (const fact of facts) {
      expect(quemSabeMaisLibrary.filter((q) => fact.test(q.question)).map((q) => q.id), String(fact)).toHaveLength(1)
    }
  })

  it('o enunciado não entrega a resposta de outra pergunta', () => {
    const leaks: [answerOf: string, about: RegExp][] = [
      ['ossos-corpo-adulto', /ossos/i],
      ['duracao-guerra-cem-anos', /Guerra dos Cem Anos/i],
      ['ano-fundacao-otan', /OTAN/],
      ['ano-fundacao-onu', /ONU/],
      ['ano-crise-mísseis-cuba', /Mísseis de Cuba/i],
      ['ano-inicio-primeira-guerra', /Primeira Guerra/i],
      ['ano-titanic', /Titanic/],
      ['apple-primeira-trilhao-dolares-2018', /Apple.*trilhão/i],
    ]
    for (const [id, about] of leaks) {
      const target = quemSabeMaisLibrary.find((q) => q.id === id)!
      const number = new RegExp(`(?<!\\d)${target.answer}(?!\\d)`)
      const guilty = quemSabeMaisLibrary.filter((q) => q.id !== id && about.test(q.question) && number.test(q.question))
      expect(guilty.map((q) => q.id), id).toEqual([])
    }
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
