import { describe, it, expect } from 'vitest'
import { normalize, fuzzyMatch, type MatchTarget } from './fuzzy-match'

describe('normalize', () => {
  it('remove acentos, baixa caixa e pontuação', () => {
    expect(normalize('São Paulo!')).toBe('sao paulo')
    expect(normalize('  Café   com Leite  ')).toBe('cafe com leite')
  })

  it('string vazia continua vazia', () => {
    expect(normalize('')).toBe('')
    expect(normalize('   ')).toBe('')
  })
})

describe('fuzzyMatch', () => {
  const targets: MatchTarget[] = [
    { id: 'sp', names: ['São Paulo', 'SP'] },
    { id: 'rj', names: ['Rio de Janeiro', 'RJ'] },
  ]

  it('casa nome exato', () => {
    expect(fuzzyMatch('São Paulo', targets)).toBe('sp')
  })

  it('casa alias curto', () => {
    expect(fuzzyMatch('SP', targets)).toBe('sp')
  })

  it('tolera erro de digitação pequeno (nomes longos)', () => {
    expect(fuzzyMatch('Sao Paolo', targets)).toBe('sp') // troca de letra
    expect(fuzzyMatch('Rio de Janero', targets)).toBe('rj') // letra faltando
  })

  it('tolera transposição de letras adjacentes como 1 erro só', () => {
    // "Rio de Jainero" troca "n" e "e" de posição vs "Rio de Janeiro" — 1 erro
    expect(fuzzyMatch('Rio de Jainero', targets)).toBe('rj')
  })

  it('rejeita nomes muito diferentes', () => {
    expect(fuzzyMatch('Belo Horizonte', targets)).toBeNull()
  })

  it('não casa nada com string vazia', () => {
    expect(fuzzyMatch('', targets)).toBeNull()
    expect(fuzzyMatch('   ', targets)).toBeNull()
  })

  it('exige exatidão maior pra nomes curtos (threshold 0 até 4 chars)', () => {
    // "SP" tem 2 chars -> threshold 0, um erro já não bate
    expect(fuzzyMatch('SX', targets)).toBeNull()
  })

  it('rejeita quando dois alvos diferentes ficam igualmente próximos (ambíguo)', () => {
    const ambiguousTargets: MatchTarget[] = [
      { id: 'a', names: ['Anna'] },
      { id: 'b', names: ['Anne'] },
    ]
    // "Ann" está a distância 1 de ambos — ambíguo, deve rejeitar
    expect(fuzzyMatch('Ann', ambiguousTargets)).toBeNull()
  })
})
