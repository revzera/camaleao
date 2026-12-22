import { describe, it, expect } from 'vitest'
import { peepFor } from './peep'

describe('peepFor', () => {
  it('dá o mesmo personagem pro mesmo nome, sem ligar pra maiúscula e espaço', () => {
    expect(peepFor('Léo')).toBe(peepFor(' léo '))
  })

  it('dá personagens diferentes pra nomes diferentes', () => {
    expect(new Set(['Ana', 'Bia', 'Caio', 'Duda', 'Enzo'].map(peepFor)).size).toBe(5)
  })

  it('gera um SVG sem nada que venha de fora nem o nome da pessoa', () => {
    const svg = decodeURIComponent(peepFor('<script>x</script>'))
    expect(svg).toMatch(/^data:image\/svg\+xml/)
    expect(svg).not.toMatch(/<script|<image|href="http/)
  })
})
