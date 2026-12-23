/** 2995.35 → "2995,35" e 12000 → "12.000". Quatro dígitos ficam sem ponto: podem ser um ano. */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2, useGrouping: 'min2' }).format(n)
}
