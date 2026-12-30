/** 2995.35 → "2995,35" e 12000 → "12.000". Sem unidade, quatro dígitos ficam sem
 *  ponto: podem ser um ano. Com unidade é quantidade: 4999 → "4.999". */
export function formatNumber(n: number, unit?: string | null): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2, useGrouping: unit ? 'always' : 'min2' }).format(n)
}

/** O símbolo do dinheiro vem antes ("R$ 4.999"); o resto, depois ("206 ossos"). */
export function unitParts(unit?: string | null): { before: string; after: string } {
  return unit === 'R$' || unit === 'US$' ? { before: unit, after: '' } : { before: '', after: unit ?? '' }
}

export function formatWithUnit(n: number, unit?: string | null): string {
  const { before, after } = unitParts(unit)
  return [before, formatNumber(n, unit), after].filter(Boolean).join(' ')
}
