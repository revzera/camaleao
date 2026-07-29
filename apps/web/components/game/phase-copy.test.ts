import { describe, it, expect } from 'vitest'
import { phaseLabel, phaseTitleShort } from './phase-copy'

describe('phaseLabel', () => {
  it('clueGiving depende do modo: "Perguntas" no Camaleão, "Dicas" nos outros', () => {
    expect(phaseLabel('clueGiving', 'word-hint')).toBe('Perguntas')
    expect(phaseLabel('clueGiving', 'hidden-name')).toBe('Dicas')
    expect(phaseLabel('clueGiving')).toBe('Dicas') // sem modeId, cai no default
  })

  it('resolve os rótulos mapeados', () => {
    expect(phaseLabel('voting')).toBe('Votação')
    expect(phaseLabel('teamAssign')).toBe('Times')
    expect(phaseLabel('characterAssign')).toBe('Personagens')
    expect(phaseLabel('reveal')).toBe('Resultado')
  })

  it('fase desconhecida retorna o próprio valor (fallback), nunca undefined', () => {
    expect(phaseLabel('fase-que-nao-existe')).toBe('fase-que-nao-existe')
  })
})

describe('phaseTitleShort', () => {
  it('clueGiving depende do modo', () => {
    expect(phaseTitleShort('clueGiving', 'word-hint')).toBe('Fase de perguntas')
    expect(phaseTitleShort('clueGiving', 'hidden-name')).toBe('Fase de dicas')
  })

  it('resolve os títulos mapeados', () => {
    expect(phaseTitleShort('teamAssign')).toBe('Montar times')
    expect(phaseTitleShort('characterAssign')).toBe('Votar personagens')
    expect(phaseTitleShort('impostorGuess')).toBe('Última chance')
  })

  it('fase desconhecida retorna o próprio valor (fallback)', () => {
    expect(phaseTitleShort('xyz')).toBe('xyz')
  })
})
