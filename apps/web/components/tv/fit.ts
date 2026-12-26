import { crowdSpots } from './crowd'

/** Maior letra em que o texto cabe em w x h, sem quebrar palavra. Estimativa:
 *  a letra grossa do app ocupa pouco mais de meia altura. */
export function fitText(text: string, w: number, h: number, max: number, min = 20): number {
  const longest = Math.max(1, ...text.split(/\s+/).map((word) => word.length))
  for (let size = max; size > min; size -= 2) {
    const perLine = Math.floor(w / (size * 0.53))
    if (longest <= perLine && Math.ceil((text.length * 1.08) / perLine) * size * 1.12 <= h) return size
  }
  return min
}

/** Times lado a lado, em até 3 fileiras (18 times). */
export function teamGrid(teams: number): { cols: number; rows: number } {
  const cols = teams <= 4 ? teams : teams <= 6 ? 3 : teams <= 12 ? 4 : 6
  return { cols, rows: Math.ceil(teams / cols) }
}

export type PeopleFit = { kind: 'faces' } | { kind: 'pills' | 'medals'; cols: number; row: number }

/** Rosto grande com nome; se não couber, nome na linha; em último caso só o
 *  rosto na cor da pessoa. */
export function fitPeople(count: number, w: number, h: number): PeopleFit {
  if (count === 0 || crowdSpots(count, w, h, 150)[0].size >= 84) return { kind: 'faces' }
  const best = (ratio: number, max: number) => {
    let found = { cols: 1, row: 0 }
    for (let cols = 1; cols <= count; cols++) {
      const row = Math.min(h / Math.ceil(count / cols), w / cols / ratio, max)
      if (row > found.row) found = { cols, row }
    }
    return found
  }
  const pills = best(4.7, 56)
  return pills.row >= 28 ? { kind: 'pills', ...pills } : { kind: 'medals', ...best(1, 56) }
}

export interface CardSpot { x: number; y: number; w: number; h: number }

/** Cartas de resposta em fileiras, no maior tamanho que couber. */
export function cardSpots(count: number, w: number, h: number, gap = 16): CardSpot[] {
  let best = { cols: 1, size: 0, w: 0, h: 0 }
  for (let cols = 1; cols <= count; cols++) {
    const cw = Math.min(360, (w - gap * (cols - 1)) / cols)
    const ch = (h - gap * (Math.ceil(count / cols) - 1)) / Math.ceil(count / cols)
    const size = Math.min(cw / 1.7, ch)
    if (size > best.size) best = { cols, size, w: cw, h: Math.min(ch, cw * 0.9) }
  }
  const rows = Math.ceil(count / best.cols)
  const top = (h - rows * best.h - (rows - 1) * gap) / 2
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / best.cols)
    const inRow = row === rows - 1 ? count - best.cols * (rows - 1) : best.cols
    const left = (w - inRow * best.w - (inRow - 1) * gap) / 2
    return { x: left + (i % best.cols) * (best.w + gap), y: top + row * (best.h + gap), w: best.w, h: best.h }
  })
}

export interface FlowItem {
  text: string
  /** Largura mínima, pra caber o nome da pessoa. */
  min: number
  /** Espaço a mais do lado do texto, como o de uma foto. */
  extra?: number
}

/** Cartas com largura conforme o texto, todas da mesma altura e com a mesma
 *  letra, a maior em que nenhum texto é cortado. `head` é o que sobra em cima
 *  do texto e `pad` o que sobra dos lados. */
export function flowCards(items: FlowItem[], w: number, h: number, { max, head, pad, gap = 14 }: { max: number; head: number; pad: number; gap?: number }): { size: number; spots: CardSpot[] } {
  const pack = (size: number, lines: number) => {
    const char = size * 0.56
    const widths = items.map(({ text, min, extra = 0 }) => {
      const longest = Math.max(1, ...text.split(/\s+/).map((word) => word.length))
      const line = lines === 1 ? text.length : Math.max(longest, Math.ceil((text.length / lines) * 1.2) + 1)
      return Math.max(min, Math.max(longest, line) * char + pad + extra)
    })
    const rows: number[][] = [[]]
    let used = 0
    widths.forEach((cw, i) => {
      if (used > 0 && used + gap + cw > w) { rows.push([]); used = 0 }
      rows[rows.length - 1].push(i)
      used += (used > 0 ? gap : 0) + cw
    })
    const card = head + lines * size * 1.15
    return { widths, rows, card, total: rows.length * card + (rows.length - 1) * gap, fits: widths.every((cw) => cw <= w) }
  }
  let last = pack(12, 6)
  let size = 12
  for (let s = max; s >= 12; s -= 1) {
    const found = [1, 2, 3, 4, 5, 6].map((lines) => pack(s, lines)).filter((p) => p.fits && p.total <= h).sort((a, b) => a.total - b.total)[0]
    if (found) { last = found; size = s; break }
  }
  const spots: CardSpot[] = []
  // Muita folga em cima e embaixo vira carta mais alta, até um limite.
  const card = Math.min(last.card * 1.35, (h - (last.rows.length - 1) * gap) / last.rows.length)
  const top = (h - last.rows.length * card - (last.rows.length - 1) * gap) / 2
  last.rows.forEach((row, r) => {
    const sum = row.reduce((a, i) => a + last.widths[i], 0)
    // A fileira estica pra alinhar com as outras, sem virar faixa.
    const grow = Math.min(1.3, (w - gap * (row.length - 1)) / Math.max(1, sum))
    let x = (w - sum * grow - gap * (row.length - 1)) / 2
    for (const i of row) {
      spots[i] = { x, y: top + r * (card + gap), w: last.widths[i] * grow, h: card }
      x += last.widths[i] * grow + gap
    }
  })
  return { size, spots }
}

/** Rostos em volta de uma carta, bem espaçados pela borda. */
export function ringSpots(count: number, w: number, h: number, max = 78): { x: number; y: number; size: number }[] {
  const inset = max * 0.62
  const [cw, ch] = [w - inset * 2, h - inset * 2]
  const size = Math.min(max, (2 * (cw + ch)) / count / 1.45)
  return Array.from({ length: count }, (_, i) => {
    let d = ((i + 0.5) / count) * 2 * (cw + ch)
    if (d < cw) return { x: inset + d, y: inset, size }
    d -= cw
    if (d < ch) return { x: w - inset, y: inset + d, size }
    d -= ch
    if (d < cw) return { x: w - inset - d, y: h - inset, size }
    return { x: inset, y: h - inset - (d - cw), size }
  })
}
