export interface Spot { x: number; y: number }

/** Lugar de cada casa: um caminho em zigue-zague que sobe da largada até o fim. */
export function boardLayout(goal: number, width: number, starters: number) {
  const base = goal <= 30 ? 6 : goal <= 50 ? 8 : 9
  // Em tela larga (TV) entram mais casas por linha, em vez de casas enormes.
  const cols = Math.max(base, Math.min(15, Math.floor(width / 76)))
  const cell = width / cols
  const cellH = Math.min(cell, 66) * 0.94
  const rows = Math.ceil(goal / cols)
  const boardH = rows * cellH
  const startSize = 32
  const perLine = Math.max(1, Math.floor((width - 76) / (startSize * 0.86)))
  const startH = Math.max(1, Math.ceil(starters / perLine)) * startSize + 10

  /** Centro da casa `n` (1 é a primeira). */
  const house = (n: number): Spot => {
    const row = Math.floor((n - 1) / cols)
    const at = (n - 1) % cols
    return { x: ((row % 2 ? cols - 1 - at : at) + 0.5) * cell, y: (rows - 1 - row + 0.5) * cellH }
  }
  /** Onde fica o boneco `i` de `n` que dividem a mesma casa (0 é a largada). */
  const token = (at: number, i: number, n: number): Spot & { size: number } => {
    if (at === 0) {
      return {
        x: 76 + ((i % perLine) + 0.5) * startSize * 0.86,
        y: boardH + 6 + (Math.floor(i / perLine) + 0.5) * startSize + 2,
        size: startSize - 2,
      }
    }
    const center = house(at)
    const room = Math.min(cell, cellH)
    if (n === 1) return { ...center, size: Math.min(room * 0.86, 52) }
    const side = Math.ceil(Math.sqrt(n))
    const lines = Math.ceil(n / side)
    const size = Math.max(16, (room * 1.05) / side)
    const step = (room - size) / Math.max(1, side - 1)
    return {
      x: center.x + ((i % side) - (side - 1) / 2) * step,
      y: center.y + (Math.floor(i / side) - (lines - 1) / 2) * step,
      size,
    }
  }
  return { cell, cellH, boardH, height: boardH + 6 + startH, house, token }
}
