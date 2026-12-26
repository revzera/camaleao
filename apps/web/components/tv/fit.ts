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

/** Times lado a lado, até 12. */
export function teamGrid(teams: number): { cols: number; rows: number } {
  const cols = teams <= 4 ? teams : teams <= 6 ? 3 : 4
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
