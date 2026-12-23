import { describe, it, expect } from 'vitest'
import { middleCardWidth, meFirst, seatInDirection, seatsAround, seatUnder } from './seats'

describe('seatsAround', () => {
  it.each([[360, 400], [390, 560], [430, 620]])('de 2 a 20 pessoas cabem em %ix%i sem encostar', (w, h) => {
    for (let n = 2; n <= 20; n++) {
      const { seats, size } = seatsAround(n, w, h)
      expect(seats).toHaveLength(n)
      for (const s of seats) {
        expect(s.x - size / 2).toBeGreaterThanOrEqual(0)
        expect(s.x + size / 2).toBeLessThanOrEqual(w)
        expect(s.y - size / 2).toBeGreaterThanOrEqual(0)
        expect(s.y + size / 2).toBeLessThanOrEqual(h)
      }
      const gaps = seats.flatMap((a, i) => seats.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y)))
      expect(Math.min(...gaps)).toBeGreaterThan(size * 0.9)
      if (n <= 12) expect(size).toBeGreaterThanOrEqual(44)
    }
  })

  it('a pessoa fica embaixo', () => {
    const { seats } = seatsAround(5, 390, 560)
    expect(seats[0].y).toBe(Math.max(...seats.map((s) => s.y)))
    expect(seats[0].x).toBeCloseTo(195)
  })
})

it('a carta do meio não cobre ninguém e continua legível', () => {
  for (const [w, h] of [[328, 320], [358, 440], [400, 560]]) {
    for (let n = 2; n <= 12; n++) {
      const { seats, size } = seatsAround(n, w, h)
      expect(middleCardWidth(seats, size, w, h)).toBeGreaterThanOrEqual(n > 8 ? 92 : 100)
    }
  }
})

it('meFirst gira a roda sem mudar a ordem', () => {
  const p = ['a', 'b', 'c'].map((id) => ({ id }))
  expect(meFirst(p, 'b').map((x) => x.id)).toEqual(['b', 'c', 'a'])
  expect(meFirst(p, 'zz')).toEqual(p)
})

describe('dar a carta', () => {
  const { seats, size } = seatsAround(6, 390, 560)
  const middle = { x: 195, y: 270 }
  it('arremessar na direção de cada pessoa acerta ela', () => {
    seats.forEach((s, i) => expect(seatInDirection(seats, middle, s.x - middle.x, s.y - middle.y)).toBe(i))
  })
  it('soltar em cima acerta; um esbarrão no meio não', () => {
    seats.forEach((s, i) => expect(seatUnder(seats, middle, s, size)).toBe(i))
    expect(seatUnder(seats, middle, { x: middle.x + 45, y: middle.y }, size)).toBe(-1)
  })
})
