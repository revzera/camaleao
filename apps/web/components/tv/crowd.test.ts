import { describe, expect, it } from 'vitest'
import { crowdSpots } from './crowd'

describe('crowdSpots', () => {
  it.each([1, 2, 3, 5, 8, 12, 20, 36])('%i pessoas cabem sem se cobrir', (n) => {
    const spots = crowdSpots(n, 500, 520)
    expect(spots).toHaveLength(n)
    for (const [i, a] of spots.entries()) {
      expect(a.x - a.size / 2).toBeGreaterThanOrEqual(-1)
      expect(a.x + a.size / 2).toBeLessThanOrEqual(501)
      expect(a.y - a.size / 2).toBeGreaterThanOrEqual(-1)
      expect(a.y + a.size / 2 + 16).toBeLessThanOrEqual(521)
      for (const b of spots.slice(i + 1)) {
        expect(Math.abs(a.x - b.x) >= a.size || Math.abs(a.y - b.y) >= a.size).toBe(true)
      }
    }
  })
  it('sala vazia não quebra', () => expect(crowdSpots(0, 500, 520)).toEqual([]))
})
