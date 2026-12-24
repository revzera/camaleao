export const WAIT_MS = 700
export const HOP_MS = 290
/** Quanto a câmera ainda fica em quem chegou antes de mostrar a casa toda. */
export const REST_MS = 1300

export interface Mover { id: string; from: number; to: number }

const house = (goal: number, points: number | undefined) => Math.min(goal, Math.max(0, points ?? 0))

/** Quem anda nesta carta, na ordem: quem anda mais vai primeiro. */
export function moversOf(goal: number, scores: Record<string, number>, before: Record<string, number>, ids: string[]): Mover[] {
  return ids.map((id) => ({ id, from: house(goal, before[id]), to: house(goal, scores[id]) }))
    .filter((m) => m.to > m.from).sort((a, b) => (b.to - b.from) - (a.to - a.from))
}

/** Duração da caminhada inteira. */
export function walkMs(goal: number, scores: Record<string, number>, before: Record<string, number>, ids: string[]): number {
  const movers = moversOf(goal, scores, before, ids)
  return movers.length ? movers.reduce((ms, m) => ms + WAIT_MS + (m.to - m.from - 1) * HOP_MS, REST_MS) : 0
}
