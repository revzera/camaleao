import { expect, it } from 'vitest'
import { formatNumber } from './format-number'

it('usa vírgula e ponto do português, sem ponto em ano', () => {
  expect(formatNumber(2995.35)).toBe('2995,35')
  expect(formatNumber(1977)).toBe('1977')
  expect(formatNumber(12000)).toBe('12.000')
  expect(formatNumber(2995.35 - 3)).toBe('2992,35')
})
