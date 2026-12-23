import { describe, it, expect } from 'vitest'
import { modesMeta } from './meta'
import { MODE_LOOKS } from './look'

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('cores de cada jogo', () => {
  it.each(modesMeta.map((m) => m.id))('%s: tem mesa e carta, e dá pra ler nas duas', (id) => {
    const look = MODE_LOOKS[id]
    expect(look).toBeDefined()
    expect(contrast('#FFFFFF', look.table)).toBeGreaterThan(4.5)
    expect(contrast('#141414', look.card)).toBeGreaterThan(4.5)
  })
})
