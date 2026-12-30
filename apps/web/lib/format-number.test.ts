import { expect, it } from 'vitest'
import { formatNumber, formatWithUnit } from './format-number'

it('usa vírgula e ponto do português, sem ponto em ano', () => {
  expect(formatNumber(2995.35)).toBe('2995,35')
  expect(formatNumber(1977)).toBe('1977')
  expect(formatNumber(12000)).toBe('12.000')
  expect(formatNumber(2995.35 - 3)).toBe('2992,35')
})

it('com unidade nunca é ano: ganha ponto, e o dinheiro vem com o símbolo na frente', () => {
  expect(formatNumber(1900, 'km')).toBe('1.900')
  expect(formatWithUnit(4999, 'R$')).toBe('R$ 4.999')
  expect(formatWithUnit(206, 'ossos')).toBe('206 ossos')
  expect(formatWithUnit(1994)).toBe('1994')
})
