export interface Seat { x: number; y: number }

const NAME_HEIGHT = 16
const EDGE = 4
/** Espaço pro selo (coroa, vidas) em cima de quem senta no alto. */
const BADGE_HEIGHT = 14

/** Lugares em volta da mesa, igualmente espaçados na borda. O lugar 0 é o de
 *  baixo (a própria pessoa) e os outros seguem em sentido horário. Com número
 *  par, a roda gira meio passo pra ficar simétrica. */
export function seatsAround(count: number, width: number, height: number): { seats: Seat[]; size: number } {
  if (count === 0) return { seats: [], size: 0 }
  const spacingFor = (size: number) => (2 * (width - size - EDGE * 2 + height - size - NAME_HEIGHT - BADGE_HEIGHT - EDGE * 2)) / count
  let size = Math.min(width * 0.23, height * 0.17, 104)
  while (size > 36 && spacingFor(size) < size * 1.32) size -= 2

  const left = size / 2 + EDGE
  const top = size / 2 + EDGE + BADGE_HEIGHT
  const w = width - left * 2
  const h = height - top - size / 2 - EDGE - NAME_HEIGHT
  const around = 2 * (w + h)
  const start = count % 2 || count === 2 ? 0 : -around / count / 2

  const seats = Array.from({ length: count }, (_, i) => {
    // Distância andada a partir do meio de baixo, pra esquerda.
    let d = (((start + (i * around) / count) % around) + around) % around
    if (d <= w / 2) return { x: left + w / 2 - d, y: top + h }
    d -= w / 2
    if (d <= h) return { x: left, y: top + h - d }
    d -= h
    if (d <= w) return { x: left + d, y: top }
    d -= w
    if (d <= h) return { x: left + w, y: top + d }
    d -= h
    return { x: left + w - d, y: top + h }
  })
  return { seats, size }
}

/** Largura da maior carta (5:7) que cabe no meio sem cobrir ninguém. */
export function middleCardWidth(seats: Seat[], size: number, width: number, height: number): number {
  const center = { x: width / 2, y: height / 2 - 8 }
  let card = Math.min(176, height * 0.42)
  const covers = (s: Seat) =>
    Math.abs(s.x - center.x) < (card + size) / 2 + 6 &&
    s.y - size / 2 < center.y + card * 0.7 + 4 &&
    s.y + size / 2 + NAME_HEIGHT > center.y - card * 0.7
  while (card > 96 && seats.some(covers)) card -= 4
  return card
}

/** Quem está jogando nesta tela vai pro lugar de baixo; a ordem da roda fica. */
export function meFirst<T extends { id: string }>(people: T[], meId?: string): T[] {
  const i = people.findIndex((p) => p.id === meId)
  return i <= 0 ? people : [...people.slice(i), ...people.slice(0, i)]
}

/** Em quem um arremesso acerta: a pessoa mais alinhada com a direção. */
export function seatInDirection(seats: Seat[], from: Seat, vx: number, vy: number): number {
  const speed = Math.hypot(vx, vy)
  let best = 0.5
  let hit = -1
  seats.forEach((s, i) => {
    if (s.x < 0) return
    const dx = s.x - from.x
    const dy = s.y - from.y
    const aligned = (dx * vx + dy * vy) / ((Math.hypot(dx, dy) || 1) * (speed || 1))
    if (aligned > best) { best = aligned; hit = i }
  })
  return hit
}

/** Em quem a carta está sendo solta: perto da pessoa e longe o bastante do
 *  meio, pra um esbarrão não entregar a carta pro vizinho. */
export function seatUnder(seats: Seat[], from: Seat, at: Seat, size: number): number {
  if (Math.hypot(at.x - from.x, at.y - from.y) < 40) return -1
  let best = size * 1.05
  let hit = -1
  seats.forEach((s, i) => {
    const d = Math.hypot(s.x - at.x, s.y - at.y)
    if (d < best && d < 0.52 * Math.hypot(s.x - from.x, s.y - from.y)) { best = d; hit = i }
  })
  return hit
}
