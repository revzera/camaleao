import { describe, expect, it } from 'vitest'
import { arrowPath, ringSpots } from './ring'

describe('ringSpots', () => {
  it.each([1, 3, 4, 8, 12, 20])('%i pessoas cabem em volta sem se cobrir', (n) => {
    const spots = ringSpots(n, 1184, 540)
    expect(spots).toHaveLength(n)
    for (const [i, a] of spots.entries()) {
      expect(a.x - a.size / 2).toBeGreaterThanOrEqual(0)
      expect(a.x + a.size / 2).toBeLessThanOrEqual(1184)
      expect(a.y - a.size / 2).toBeGreaterThanOrEqual(0)
      expect(a.y + a.size / 2).toBeLessThanOrEqual(540)
      for (const b of spots.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.size * 1.1)
    }
  })
})

describe('arrowPath', () => {
  const at = (x: number, y: number) => ({ x, y, size: 100 })
  it('desvia de quem está no caminho', () => {
    const straight = arrowPath(at(0, 0), at(600, 0)).line
    expect(arrowPath(at(0, 0), at(600, 0), [at(300, 0)]).line).not.toBe(straight)
  })
  it('voto em si vira um laço', () => expect(arrowPath(at(200, 200), at(200, 200)).line).toContain('C'))
})
