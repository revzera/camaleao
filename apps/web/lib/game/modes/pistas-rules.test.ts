import { describe, it, expect } from 'vitest'
import { pistasCards } from '../content/library/pistas'
import { defaultJudge, guesserPoints, isRightAnswer, mediatorPoints, nextInOrder, shuffled } from './pistas-rules'

const byId = (id: string) => pistasCards.find((c) => c.id === id)!
const right = (guess: string, id: string) => isRightAnswer(guess, byId(id), pistasCards)

describe('pontos', () => {
  it.each([[1, 9, 1], [2, 8, 2], [3, 7, 3], [4, 6, 4], [5, 5, 5], [6, 4, 6], [7, 3, 7], [8, 2, 8], [9, 1, 9], [10, 1, 9]])(
    'na pista %i: quem acertou anda %i, o mediador %i', (n, guesser, mediator) => {
      expect(guesserPoints(n)).toBe(guesser)
      expect(guesserPoints(n, true)).toBe(guesser * 2)
      expect(mediatorPoints(n)).toBe(mediator)
    })
  it('ninguém acertou: 10 pro mediador', () => expect(mediatorPoints(null)).toBe(10))
})

describe('o app confere o chute', () => {
  it('perdoa acento, maiúscula, artigo, apelido e letra trocada', () => {
    for (const g of ['goku', 'O GOKU', 'son goku', 'Kakarotto']) expect(right(g, 'goku')).toBe(true)
    for (const g of ['ver o peso', 'Veropa', 'mercado ver-o-pezo']) expect(right(g, 'ver-o-peso')).toBe(true)
    for (const g of ['a chegada do homem a lua', 'apolo 11']) expect(right(g, 'homem-na-lua')).toBe(true)
  })
  it('não perdoa número errado nem resposta vazia', () => {
    expect(right('Apollo 12', 'homem-na-lua')).toBe(false)
    expect(right('Apollo 1', 'homem-na-lua')).toBe(false)
    expect(right('???', 'goku')).toBe(false)
    expect(right('Gohan', 'goku')).toBe(false)
  })
  it('a resposta de uma carta nunca vale em outra', () => {
    const wrong: string[] = []
    for (const a of pistasCards) for (const b of pistasCards) {
      for (const name of [a.answer, ...a.aliases]) {
        if (isRightAnswer(name, b, [a, b]) !== (a.id === b.id)) wrong.push(`${name} em ${b.id}`)
      }
    }
    expect(wrong).toEqual([])
  })
})

it('o valor marcado depende do tipo da sala', () => {
  expect(defaultJudge('local')).toBe('mediador')
  expect(defaultJudge('online')).toBe('app')
})

it('a roda pula quem não joga e continua certa depois de quem saiu', () => {
  expect(nextInOrder(['a', 'b', 'c'], 'c', ['a', 'b', 'c'])).toBe('a')
  expect(nextInOrder(['a', 'b', 'c'], 'a', ['a', 'c'])).toBe('c')
  expect(nextInOrder(['a', 'b', 'c'], 'b', ['a', 'c'])).toBe('c')
  expect(nextInOrder(['a', 'b'], 'a', [])).toBeNull()
})

it('embaralhar mantém tudo, sem repetir', () => {
  expect(shuffled([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5])
})
