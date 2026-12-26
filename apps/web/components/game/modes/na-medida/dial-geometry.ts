import { BANDS, pointsFor } from '@/lib/game/modes/na-medida-rules'

/** O medidor num desenho de 400 x 230: 0 à esquerda, 50 no alto, 100 à direita. */
export const DIAL = { w: 400, h: 230, cx: 200, cy: 200, r: 180 }

export interface Point { x: number; y: number }

// Arredondado: servidor e navegador podem discordar na última casa do seno.
const n = (v: number) => +v.toFixed(2)
export function spot(value: number, radius: number): Point {
  const angle = Math.PI * (1 - value / 100)
  return { x: n(DIAL.cx + radius * Math.cos(angle)), y: n(DIAL.cy - radius * Math.sin(angle)) }
}
/** Fatia entre dois valores, do centro até a borda. */
export function slice(from: number, to: number, radius: number = DIAL.r): string {
  const [a, b] = [spot(Math.max(0, from), radius), spot(Math.min(100, to), radius)]
  return `M${DIAL.cx} ${DIAL.cy}L${a.x} ${a.y}A${radius} ${radius} 0 0 1 ${b.x} ${b.y}Z`
}

/** Pra onde o dedo aponta, visto do centro. Abaixo da base, vai pro lado mais perto. */
export function valueAt(dx: number, dy: number): number {
  if (dy >= 0) return dx < 0 ? 0 : 100
  return Math.round(100 * (1 - Math.atan2(-dy, dx) / Math.PI))
}

/** As sete fatias em volta do ponto: a de 4 no meio, as outras dos dois lados.
 *  A borda fica meio passo depois do limite: ponteiro inteiro nunca cai em cima da linha. */
export interface Band { points: number; from: number; to: number }
export function bandsOf(target: number): Band[] {
  const edges = [-0.5, ...BANDS.map((b) => b.reach + 0.5)]
  const sides = BANDS.flatMap(({ points }, i) => (i === 0
    ? [{ points, from: target - edges[1], to: target + edges[1] }]
    : [{ points, from: target - edges[i + 1], to: target - edges[i] }, { points, from: target + edges[i], to: target + edges[i + 1] }]))
  return sides
    .map(({ points, from, to }) => ({ points, from: Math.max(0, from), to: Math.min(100, to) }))
    .filter((b) => b.to - b.from > 0.5 || b.points === BANDS[0].points)
}
const holds = (b: Band, value: number) => value >= b.from && value <= b.to
export const middle = (b: Band) => (b.from + b.to) / 2

/** Um ponteiro reto, com quem está nele: o primeiro fica mais perto da borda. */
export interface Needle {
  value: number
  points: number
  faces: { index: number; radius: number }[]
  /** Quem não coube na linha: uma pilha de rostinhos no pé dela. */
  pile: { index: number; radius: number }[]
}

/** Acima disso, ou se todo mundo parar junto, a revelação agrupa por fatia. */
const ONE_BY_ONE = 9
const ROWS = 3
/** A pilha desce daqui até perto do eixo. */
const PILE_END = 42
const rowRadius = (row: number, size: number) => DIAL.r - size / 2 - 9 - row * (size + 4)

/** Cada rosto na linha do próprio valor. Quem encostaria no vizinho entra uma
 *  fileira pra dentro. null quando não cabe. */
function rowsOf(values: number[], size: number): number[] | null {
  const placed: Point[] = []
  const rows = Array<number>(values.length)
  for (const i of values.map((_, k) => k).sort((a, b) => values[a] - values[b] || a - b)) {
    const row = Array.from({ length: ROWS }, (_, k) => k).find((k) => {
      const at = spot(values[i], rowRadius(k, size))
      return placed.every((p) => Math.hypot(p.x - at.x, p.y - at.y) >= size * 0.94)
    })
    if (row === undefined) return null
    placed.push(spot(values[i], rowRadius(row, size)))
    rows[i] = row
  }
  return rows
}

export const isCrowded = (values: number[], size: number) => values.length > ONE_BY_ONE || rowsOf(values, size) === null

/** Os ponteiros da revelação. Com pouca gente, um por pessoa. Com muita, um por
 *  fatia, mas só depois da tampa abrir: antes, o grupo entregaria o ponto. */
export function needlesOf(values: number[], target: number, size: number, opened: boolean): Needle[] {
  const crowded = isCrowded(values, size)
  if (!crowded || !opened) {
    const rows = crowded ? values.map((v, i) => values.slice(0, i).filter((o) => Math.abs(o - v) < 5).length % ROWS) : rowsOf(values, size)!
    return values.map((value, index) => ({ value, points: pointsFor(target, value), faces: [{ index, radius: rowRadius(rows[index], size) }], pile: [] }))
  }
  const line = (value: number, points: number, indexes: number[]): Needle => {
    const fits = indexes.length <= ROWS ? ROWS : ROWS - 1
    const rest = indexes.slice(fits)
    return {
      value, points,
      faces: indexes.slice(0, fits).map((index, row) => ({ index, radius: rowRadius(row, size) })),
      pile: rest.map((index, k) => {
        const top = rowRadius(fits, size) + 4
        return { index, radius: top - k * Math.min(size * 0.42, (top - PILE_END) / Math.max(1, rest.length - 1)) }
      }),
    }
  }
  const all = values.map((_, i) => i).sort((a, b) => values[a] - values[b])
  const lines = bandsOf(target).flatMap((b) => {
    const inside = all.filter((i) => pointsFor(target, values[i]) === b.points && holds(b, values[i]))
    // Sozinho na fatia, o ponteiro é o dele mesmo.
    return inside.length ? [line(inside.length === 1 ? values[inside[0]] : middle(b), b.points, inside)] : []
  })
  // Fora das fatias, junta só quem parou perto.
  const far: number[][] = []
  for (const i of all.filter((k) => pointsFor(target, values[k]) === 0)) {
    const last = far.at(-1)
    if (last && values[i] - values[last[0]] <= 10) last.push(i)
    else far.push([i])
  }
  return [...lines, ...far.map((g) => line(g.reduce((sum, i) => sum + values[i], 0) / g.length, 0, g))]
}

/** Do eixo até a borda, sempre em linha reta. */
export function needlePath(value: number): string {
  const [a, b] = [spot(value, 26), spot(value, DIAL.r - 2)]
  return `M${a.x} ${a.y}L${b.x} ${b.y}`
}
