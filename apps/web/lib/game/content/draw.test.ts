import { describe, it, expect } from 'vitest'
import { drawContent, EMPTY_MEMORY, slugId, type DrawMemory } from './draw'

const pool = ['a', 'b', 'c', 'd', 'e', 'f']
const idOf = (s: string) => s
const seen = (entries: Record<string, [by: number, last: number]>): DrawMemory => ({
  usage: {}, seen: Object.fromEntries(Object.entries(entries).map(([id, [by, last]]) => [id, { by, last }])),
})

describe('drawContent: ordem de preferência', () => {
  it('o que já saiu na sala fica de fora enquanto houver outra coisa, mesmo que ninguém lembre dele', () => {
    const memory = seen({ f: [4, 9] })
    for (let i = 0; i < 20; i++) {
      expect(drawContent({ pool, idOf, usedInRoom: ['a', 'b', 'c', 'd', 'e'], memory }).items).toEqual(['f'])
    }
  })

  it('grupo misto: visto por 1 de 4 vem antes de visto por 3 de 4', () => {
    // O de 1 pessoa foi visto agora há pouco: a quantidade de gente pesa mais que a data.
    const memory = seen({ a: [3, 10], b: [1, 999] })
    expect(drawContent({ pool: ['a', 'b'], idOf, count: 2, memory }).items).toEqual(['b', 'a'])
  })

  it('com a mesma quantidade de gente, volta o visto há mais tempo', () => {
    const memory = seen({ a: [4, 30], b: [4, 10], c: [4, 20] })
    expect(drawContent({ pool: ['a', 'b', 'c'], idOf, count: 3, memory }).items).toEqual(['b', 'c', 'a'])
  })

  it('no empate, sai mais o menos usado no geral, sem proibir o mais usado', () => {
    const memory = { usage: { a: 9 }, seen: {} }
    let a = 0
    for (let i = 0; i < 2000; i++) if (drawContent({ pool: ['a', 'b'], idOf, memory }).items[0] === 'a') a++
    // Peso 1/10 contra 1: cerca de 9%.
    expect(a).toBeGreaterThan(80)
    expect(a).toBeLessThan(320)
  })
})

describe('drawContent: nunca trava', () => {
  it('sala que esgotou tudo recomeça pelo mais antigo e atualiza a memória', () => {
    const drawn = drawContent({ pool, idOf, count: 2, usedInRoom: pool })
    expect(drawn.items).toEqual(['a', 'b'])
    expect(drawn.usedInRoom).toEqual(['c', 'd', 'e', 'f', 'a', 'b'])
  })

  it('completa com repetidos só o que faltar', () => {
    const drawn = drawContent({ pool, idOf, count: 3, usedInRoom: ['a', 'b', 'c', 'd'] })
    expect(new Set(drawn.items)).toEqual(new Set(['e', 'f', 'a']))
  })

  it('pedir mais do que existe devolve o que existe, sem repetir', () => {
    expect([...drawContent({ pool, idOf, count: 50 }).items].sort()).toEqual(pool)
    expect(drawContent({ pool: [], idOf }).items).toEqual([])
  })

  it('guarda ids de outros temas na memória da sala', () => {
    expect(drawContent({ pool: ['a'], idOf, usedInRoom: ['outro-tema'] }).usedInRoom).toEqual(['outro-tema', 'a'])
  })
})

it('mesmo grupo em 10 salas novas não repete enquanto houver conteúdo', () => {
  const big = Array.from({ length: 60 }, (_, i) => `q${i}`)
  const memory: DrawMemory = { usage: {}, seen: {} }
  const out: string[] = []
  for (let room = 0; room < 10; room++) {
    for (const id of drawContent({ pool: big, idOf, count: 5, memory }).items) {
      out.push(id)
      memory.seen[id] = { by: 4, last: out.length }
    }
  }
  expect(new Set(out).size).toBe(50)
})

it('sem nenhuma memória, qualquer item pode sair', () => {
  const out = new Set(Array.from({ length: 300 }, () => drawContent({ pool, idOf, memory: EMPTY_MEMORY }).items[0]))
  expect(out.size).toBe(pool.length)
})

it('slugId tira acento, espaço e pontuação', () => {
  expect(slugId('  Pão de Açúcar! ')).toBe('pao-de-acucar')
})
