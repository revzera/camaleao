export const RULER_W = 1184
/** Até aqui cabe uma fileira só. Com mais gente, metade fica embaixo da régua. */
const ONE_ROW = 10
const MAX_PITCH = 190

export interface Mark { id: string; guess: number }
export interface MarkSpot { x: number; below: boolean }
export interface Ruler {
  spots: Record<string, MarkSpot>
  /** Onde a resposta para depois de passar por `n` palpites diferentes. */
  stopAfter: (n: number) => number
  /** O lugar aberto pra resposta, no meio dos palpites. Se alguém acertou em
   *  cheio, é o lugar dessa pessoa. */
  answerX: number | null
  size: number
  room: number
  crowd: boolean
}

/** A régua é por ordem, não por escala: 3 e 999.999 ficam a um passo um do
 *  outro, e palpites iguais ficam lado a lado. `people` é quanta gente ainda
 *  pode entrar, pro tamanho do rosto não mudar no meio. */
export function rulerOf(marks: Mark[], people: number, answer: number | null): Ruler {
  const crowd = people > ONE_ROW
  const sorted = [...marks].sort((a, b) => a.guess - b.guess)
  const exact = sorted.flatMap((m, i) => (m.guess === answer ? [i] : []))
  const gap = answer === null || exact.length > 0 ? 0 : 1
  const slots = sorted.length + gap
  // Largura de cada pessoa. Com duas fileiras, a vizinha da mesma fileira está a dois passos.
  const room = Math.min(MAX_PITCH, crowd ? (2 * RULER_W) / (people + 2) : RULER_W / (people + 1))
  const pitch = Math.min(MAX_PITCH, (RULER_W - (crowd ? room / 2 : 0)) / Math.max(1, slots))
  const at = (slot: number) => RULER_W / 2 + (slot - (slots - 1) / 2) * pitch
  const before = answer === null ? sorted.length : sorted.filter((m) => m.guess <= answer).length
  const spots = Object.fromEntries(sorted.map((m, i) => [m.id, { x: at(i < before ? i : i + gap), below: crowd && i % 2 === 1 }]))
  const values = [...new Set(sorted.map((m) => m.guess))]
  return {
    spots, crowd, room,
    size: Math.min(crowd ? 68 : 126, room * 0.74),
    answerX: answer === null ? null : exact.length > 0 ? at((exact[0] + exact.at(-1)!) / 2) : at(before),
    stopAfter: (n) => (n <= 0 ? 36 : at(sorted.filter((m) => m.guess <= values[n - 1]).length - 0.5)),
  }
}
