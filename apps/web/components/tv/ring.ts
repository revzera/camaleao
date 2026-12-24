import type { Spot } from './crowd'

const FULL = [[-Math.PI / 2, Math.PI * 1.5]]
/** Sem ninguém em cima nem embaixo: o meio fica livre pra quem ganhou. */
const SIDES = [[-Math.PI / 3, Math.PI / 3], [(Math.PI * 2) / 3, (Math.PI * 4) / 3]]
const SIDES_MIN = 88

/** Em volta da mesa, com a mesma distância entre vizinhos. Pouca gente senta
 *  só nos lados; mesa cheia usa a volta toda. */
export function ringSpots(count: number, w: number, h: number, max = 120): Spot[] {
  for (let size = max; size >= SIDES_MIN; size -= 2) {
    const spots = seat(count, w, h, size, SIDES)
    if (spots) return spots
  }
  for (let size = max; size > 40; size -= 2) {
    const spots = seat(count, w, h, size, FULL)
    if (spots) return spots
  }
  return seat(count, w, h, 40, FULL, true)!
}

function seat(count: number, w: number, h: number, size: number, arcs: number[][], force = false): Spot[] | null {
  const [rx, ry] = [(w - size * 1.35) / 2, (h - size * 1.3) / 2]
  const spots: Spot[] = []
  for (const [i, [from, to]] of arcs.entries()) {
    const here = Math.floor(count / arcs.length) + (i < count % arcs.length ? 1 : 0)
    if (!here) continue
    const path: { x: number; y: number; at: number }[] = []
    for (let k = 0; k <= 360; k++) {
      const a = from + ((to - from) * k) / 360
      const p = { x: w / 2 + rx * Math.cos(a), y: h / 2 + ry * Math.sin(a) - size * 0.05 }
      const last = path.at(-1)
      path.push({ ...p, at: last ? last.at + Math.hypot(p.x - last.x, p.y - last.y) : 0 })
    }
    const step = path.at(-1)!.at / here
    if (!force && here > 1 && step < size * 1.34) return null
    for (let k = 0; k < here; k++) {
      const { x, y } = path.find((q) => q.at >= step * (k + 0.5))!
      spots.push({ x, y, size })
    }
  }
  return spots
}

interface Point { x: number; y: number }
const BENDS = [0.12, -0.12, 0.3, -0.3, 0.55, -0.55]

/** De um rosto a outro: a curva e a ponta da seta, desviando de `others`. */
export function arrowPath(a: Spot, b: Spot, others: Spot[] = []): { line: string; tip: string } {
  let end: Point
  let from: Point
  let line: string
  if (a.x === b.x && a.y === b.y) {
    // Votou em si: um laço do lado esquerdo.
    const r = a.size / 2
    from = { x: a.x - r * 2.1, y: a.y - r * 0.9 }
    end = { x: a.x - r * 1.16, y: a.y - r * 0.15 }
    line = `M${a.x - r * 0.55} ${a.y - r * 0.95}C${a.x - r * 1.2} ${a.y - r * 2.1} ${from.x} ${from.y} ${end.x} ${end.y}`
  } else {
    const curve = (bend: number) => {
      const mid = { x: (a.x + b.x) / 2 - (b.y - a.y) * bend, y: (a.y + b.y) / 2 + (b.x - a.x) * bend }
      const off = (p: Spot, gap: number) => {
        const k = (p.size / 2 + gap) / (Math.hypot(mid.x - p.x, mid.y - p.y) || 1)
        return { x: p.x + (mid.x - p.x) * k, y: p.y + (mid.y - p.y) * k }
      }
      return { mid, start: off(a, 4), end: off(b, 14) }
    }
    const free = (bend: number) => {
      const c = curve(bend)
      return !Array.from({ length: 21 }, (_, i) => i / 20).some((t) => {
        const at = (k: 'x' | 'y') => (1 - t) ** 2 * c.start[k] + 2 * t * (1 - t) * c.mid[k] + t ** 2 * c.end[k]
        return others.some((o) => Math.hypot(at('x') - o.x, at('y') - o.y) < o.size / 2 + 4)
      })
    }
    const c = curve(BENDS.find(free) ?? BENDS[0])
    from = c.mid
    end = c.end
    line = `M${c.start.x} ${c.start.y}Q${from.x} ${from.y} ${end.x} ${end.y}`
  }
  const angle = Math.atan2(end.y - from.y, end.x - from.x)
  const at = (turn: number, r: number) => `${end.x + Math.cos(angle + turn) * r} ${end.y + Math.sin(angle + turn) * r}`
  return { line, tip: `M${at(0, 11)}L${at(2.35, 17)}L${at(-2.35, 17)}Z` }
}
