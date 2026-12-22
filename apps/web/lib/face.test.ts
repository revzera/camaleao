import { describe, it, expect } from 'vitest'
import { faceFor } from './face'

describe('faceFor', () => {
  it('dá o mesmo rosto pro mesmo nome, sem ligar pra maiúscula e espaço', () => {
    expect(faceFor('Léo')).toBe(faceFor(' léo '))
  })

  it('dá rostos diferentes pra nomes diferentes', () => {
    expect(new Set(['Ana', 'Bia', 'Caio', 'Duda', 'Enzo'].map(faceFor)).size).toBe(5)
  })

  it('gera um SVG sem nada que venha de fora nem o nome da pessoa', () => {
    const svg = decodeURIComponent(faceFor('<script>x</script>'))
    expect(svg).toMatch(/^data:image\/svg\+xml/)
    expect(svg).not.toMatch(/<script|<image|href="http/)
  })
})
