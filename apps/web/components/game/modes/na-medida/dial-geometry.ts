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

/** Põe cada rosto o mais perto possível do seu valor, sem um cobrir o outro:
 *  ninguém fica a menos de `gap` do vizinho, nem fora de 0 a 100. */
export function spread(values: number[], gap: number): number[] {
  const count = values.length
  const step = count > 1 ? Math.min(gap, 100 / (count - 1)) : gap
  const order = values.map((_, i) => i).sort((a, b) => values[a] - values[b] || a - b)
  // Quem encosta vira um bloco só, centrado na média dos valores dele.
  const blocks: { sum: number; size: number }[] = []
  order.forEach((index, place) => {
    blocks.push({ sum: values[index] - place * step, size: 1 })
    while (blocks.length > 1) {
      const [a, b] = blocks.slice(-2)
      if (a.sum / a.size < b.sum / b.size) break
      blocks.splice(-2, 2, { sum: a.sum + b.sum, size: a.size + b.size })
    }
  })
  const out = Array<number>(count)
  let place = 0
  for (const { sum, size } of blocks) {
    for (let k = 0; k < size; k++, place++) {
      out[order[place]] = Math.min(100 - (count - 1 - place) * step, Math.max(place * step, sum / size + place * step))
    }
  }
  return out
}

/** Até quantos rostos cabem numa fileira só. */
export const ONE_ROW = 9

/** Onde fica cada rosto. Com muita gente são duas fileiras alternadas: numa só,
 *  o leque abriria tanto que os fios cruzariam o mostrador. */
export function faceSpots(values: number[], faceSize: number) {
  const inner = DIAL.r + faceSize / 2 + 14
  const double = values.length > ONE_ROW
  const gap = ((faceSize + (double ? 9 : 3)) / inner) * (100 / Math.PI)
  const places = spread(values, double ? gap / 2 : gap)
  const order = places.map((_, i) => i).sort((a, b) => places[a] - places[b])
  const rings = places.map((_, i) => (double && order.indexOf(i) % 2 ? inner + faceSize + 1 : inner))
  return { places, rings }
}

/** Do meio do mostrador até a borda no valor certo, e dali até o rosto. */
export function threadPath(value: number, place: number, end: number): string {
  const [inner, tip, out] = [spot(value, 98), spot(value, DIAL.r), spot(place, end)]
  return `M${inner.x} ${inner.y}L${tip.x} ${tip.y}L${out.x} ${out.y}`
}
