/** O rosto de quem apostou, sobre a pilha dele. */
export const betMedal = (cell: number) => Math.round(Math.max(34, cell * 0.36))
/** Altura de uma aposta: rosto, nome e a pilha. */
export const betTall = (cell: number) => Math.max(cell * 1.04, betMedal(cell) + 18 + cell * 0.44)
const GAP = 14
const PAD = 16
const headOf = (cell: number) => Math.round(Math.min(108, Math.max(46, cell * 0.5)))

/** Largura do lugar na mesa. O rosto e o número do palpite pedem um mínimo. */
export const matWidth = (bets: number, cell: number, lines: number) => Math.max(headOf(cell) * 2.7, Math.ceil(bets / lines) * cell + PAD)

/** O maior tamanho de aposta em que a mesa toda cabe. `counts` é quantas
 *  apostas cada palpite levou. */
export function betsFit(counts: number[], w: number, h: number): { cell: number; lines: number; head: number } {
  for (let cell = 250; cell > 60; cell -= 2) {
    for (const lines of [1, 2, 3]) {
      if (lines > Math.max(1, ...counts)) continue
      const widths = counts.map((n) => matWidth(n, cell, lines))
      if (widths.some((mat) => mat > w)) continue
      let rows = 1
      let used = 0
      for (const mat of widths) {
        if (used > 0 && used + GAP + mat > w) { rows++; used = 0 }
        used += (used > 0 ? GAP : 0) + mat
      }
      if (rows * (lines * betTall(cell) + headOf(cell) + PAD) + (rows - 1) * GAP <= h) return { cell, lines, head: headOf(cell) }
    }
  }
  return { cell: 60, lines: 3, head: headOf(60) }
}
