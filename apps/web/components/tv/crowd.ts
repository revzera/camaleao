export interface Spot { x: number; y: number; size: number }

/** Rostos em fileiras, do maior tamanho que couber em w x h, sem um cobrir o outro. */
export function crowdSpots(count: number, w: number, h: number, max = 180): Spot[] {
  // No mesmo tamanho, fica a grade com menos lugar sobrando e mais larga.
  let best = { cols: 1, rows: count, size: 0, spare: 0 }
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols)
    const size = Math.min(w / cols / 1.35, h / rows / 1.45, max)
    const spare = cols * rows - count
    if (size > best.size || (size === best.size && spare <= best.spare)) best = { cols, rows, size, spare }
  }
  const { cols, rows, size } = best
  const stepX = Math.min(w / cols, size * 1.6)
  const stepY = Math.min(h / rows, size * 1.65)
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols)
    const inRow = row === rows - 1 ? count - cols * (rows - 1) : cols
    return { x: w / 2 + ((i % cols) - (inRow - 1) / 2) * stepX, y: h / 2 + (row - (rows - 1) / 2) * stepY - size * 0.06, size }
  })
}
