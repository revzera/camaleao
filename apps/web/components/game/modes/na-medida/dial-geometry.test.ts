import { describe, expect, it } from 'vitest'
import { pointsFor } from '@/lib/game/modes/na-medida-rules'
import { bandsOf, DIAL, isCrowded, needlesOf, spot, valueAt } from './dial-geometry'

describe('mostrador', () => {
  it('o dedo aponta pro mesmo valor que o ponteiro desenha', () => {
    for (const v of [0, 7, 25, 50, 68, 93, 100]) {
      const { x, y } = spot(v, 120)
      expect(valueAt(x - DIAL.cx, y - DIAL.cy)).toBe(v)
    }
  })
  it('abaixo da base, vai pro lado mais perto', () => {
    expect(valueAt(-50, 20)).toBe(0)
    expect(valueAt(50, 20)).toBe(100)
  })
  it('todo ponteiro cai dentro da fatia dos pontos dele, nunca em cima da linha', () => {
    for (const target of [0, 1, 3, 37, 50, 88, 100]) {
      const bands = bandsOf(target)
      for (let v = 0; v <= 100; v++) {
        const inside = bands.filter((b) => v >= b.from && v <= b.to)
        expect(inside.map((b) => b.points)).toEqual(pointsFor(target, v) > 0 ? [pointsFor(target, v)] : [])
      }
    }
  })
})

describe('ponteiros da revelação', () => {
  it('com pouca gente, cada um fica na própria linha e ninguém se cobre', () => {
    const values = [58, 66, 75, 31, 69, 70, 12]
    const needles = needlesOf(values, 70, 40, true)
    expect(needles.map((n) => n.value)).toEqual(values)
    const at = needles.map((n) => spot(n.value, n.faces[0].radius))
    at.forEach((a, i) => at.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(37)))
  })
  it('mesmo valor: empilha na mesma linha', () => {
    const needles = needlesOf([50, 50, 50], 50, 40, true)
    expect(new Set(needles.map((n) => n.faces[0].radius)).size).toBe(3)
    expect(needles.every((n) => n.value === 50)).toBe(true)
  })
  const many = [58, 66, 75, 31, 69, 70, 12, 90, 71, 72, 68, 73, 44, 70, 99]
  it('com muita gente, um ponteiro por fatia, dentro dela, com todo mundo', () => {
    expect(isCrowded(many, 40)).toBe(true)
    const needles = needlesOf(many, 70, 31, true)
    const inside = needles.map((n) => [...n.faces.map((f) => f.index), ...n.pile.map((f) => f.index)])
    // A pilha desce pela linha sem chegar no eixo, e ninguém vira só um número.
    for (const n of needles) n.pile.forEach((f, i) => { expect(f.radius).toBeGreaterThan(40); if (i) expect(f.radius).toBeLessThan(n.pile[i - 1].radius) })
    expect(inside.flat().sort((a, b) => a - b)).toEqual(many.map((_, i) => i))
    needles.forEach((n, i) => {
      for (const k of inside[i]) expect(pointsFor(70, many[k])).toBe(n.points)
      if (n.points > 0) expect(bandsOf(70).find((b) => n.value >= b.from && n.value <= b.to)?.points).toBe(n.points)
    })
    expect(needles.filter((n) => n.points === 4)).toHaveLength(1)
  })
  it('antes de abrir, o desenho não muda com o ponto', () => {
    const at = (target: number) => needlesOf(many, target, 31, false).map((n) => [n.value, n.faces])
    expect(at(10)).toEqual(at(90))
  })
  it('quatro ou mais no mesmo lugar também agrupa', () => {
    expect(isCrowded([70, 70, 70, 70], 40)).toBe(true)
  })
})
