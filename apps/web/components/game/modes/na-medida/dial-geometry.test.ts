import { describe, expect, it } from 'vitest'
import { DIAL, faceSpots, spot, spread, valueAt } from './dial-geometry'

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
  it('quem está longe fica no lugar, quem está junto abre em leque', () => {
    expect(spread([20, 80], 5)).toEqual([20, 80])
    expect(spread([50, 50, 50], 10)).toEqual([40, 50, 60])
  })
  it('ninguém encosta no vizinho nem sai do mostrador', () => {
    for (const values of [Array(15).fill(100), Array(15).fill(0), [0, 0, 1, 99, 100, 100, 50, 50, 51]]) {
      const sorted = spread(values, 6).sort((a, b) => a - b)
      expect(sorted[0]).toBeGreaterThanOrEqual(-1e-9)
      expect(sorted.at(-1)).toBeLessThanOrEqual(100 + 1e-9)
      sorted.slice(1).forEach((v, i) => expect(v - sorted[i]).toBeGreaterThanOrEqual(5.999))
    }
  })
  it('15 rostos no mesmo ponto não se cobrem', () => {
    const { places, rings } = faceSpots(Array(15).fill(70), 27)
    const at = places.map((p, i) => spot(p, rings[i]))
    at.forEach((a, i) => at.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(26)))
  })
})
