import art from './casarao.json'

/** Medidas do desenho do tabuleiro, em px dele mesmo. A câmera faz o zoom. */
export const BOARD_W = 1150
export const BOARD_H = BOARD_W * art.ratio
/** Um "metro" da maquete: um boneco tem 1,7 de altura. */
export const UNIT = BOARD_W * art.unit

export interface Spot { x: number; y: number }
export interface Camera { x: number; y: number; zoom: number }
type Pair = number[]

const spot = ([x, y]: Pair): Spot => ({ x: x * BOARD_W, y: y * BOARD_H })
const boards = art.boards as Record<string, { houses: Pair[]; rooms: string[] }>

/** Desenho do tabuleiro com `goal` casas; 0 é o jardim, onde todo mundo começa. */
export function boardArt(goal: number) {
  const key = boards[goal] ? goal : 50
  const { houses, rooms } = boards[key]
  return { image: `/boards/casarao-${key}.webp`, houses: houses.map(spot), rooms }
}
export const LIGHTS = { lamps: art.lamps.map(spot), fire: spot(art.fire), chimney: spot(art.chimney) }
const YARD = art.yard.map(spot)

/** Onde pisa o boneco `i` de `n` que dividem a casa `at`. */
export function tokenSpot(houses: Spot[], at: number, i: number, n: number, gap = 0.62): Spot & { scale: number } {
  if (at === 0) return { ...YARD[i % YARD.length], scale: 0.8 }
  const center = houses[at]
  if (n === 1) return { ...center, scale: 1 }
  const cols = n > 6 ? 5 : n > 3 ? Math.ceil(n / 2) : n
  const row = Math.floor(i / cols)
  const inRow = Math.min(cols, n - row * cols)
  const scale = n > 6 ? 0.58 : n > 3 ? 0.7 : 0.8
  return {
    x: center.x + ((i % cols) - (inRow - 1) / 2) * UNIT * gap * scale,
    y: center.y + (row - (Math.ceil(n / cols) - 1) / 2) * UNIT * 0.4 * scale,
    scale,
  }
}

/** A casa inteira na tela, com `foot` px livres embaixo. */
export function wideCamera(width: number, height: number, foot = 0): Camera {
  const zoom = Math.min((width * 1.08) / BOARD_W, (height - foot - 12) / (BOARD_H * 0.9))
  return { zoom, x: width / 2 - (BOARD_W / 2) * zoom, y: (height - foot) / 2 - BOARD_H * 0.495 * zoom }
}
/** De perto, com `at` um pouco abaixo do meio e sem passar da borda do desenho. */
export function closeCamera(width: number, height: number, at: Spot): Camera {
  const zoom = Math.max(wideCamera(width, height).zoom * 1.35, Math.min(width / (UNIT * 6.4), height / (UNIT * 5)))
  return clampCamera(width, height, { zoom, x: width / 2 - at.x * zoom, y: height * 0.62 - (at.y - UNIT * 0.5) * zoom })
}
export function clampCamera(width: number, height: number, { zoom, x, y }: Camera): Camera {
  const keep = (value: number, size: number, box: number) => {
    const [a, b] = [box - size - 24, 24]
    return Math.min(Math.max(a, b), Math.max(Math.min(a, b), value))
  }
  return { zoom, x: keep(x, BOARD_W * zoom, width), y: keep(y, BOARD_H * zoom, height) }
}
