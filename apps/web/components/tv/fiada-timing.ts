import type { FiadaRound } from '@/lib/game/modes/conversa-fiada'

/** Os tempos da revelação. O celular espera por eles (TvHold) ou, sem TV, abre
 *  as definições no mesmo ritmo. */
const INTRO_MS = 1400
/** A definição sozinha, com quem votou nela. */
const LOOK_MS = 1500
/** Aberta: quem escreveu e quem caiu. */
const OPEN_MS = 2300
/** Ninguém caiu: passa mais rápido. */
const EMPTY_MS = 1000
const ALL_LIES_MS = 24_000
const TRUTH_LOOK_MS = 1900
const TRUTH_OPEN_MS = 4200
const LAST_LOOK_MS = 900

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

type Option = FiadaRound['options'][number]

/** As inventadas primeiro, da que enganou menos pra que enganou mais, e a
 *  verdadeira por último. */
export function revealOrder(round: FiadaRound): Option[] {
  return [...round.options].sort((a, b) => Number(a.truth) - Number(b.truth) || a.voterIds.length - b.voterIds.length || a.number - b.number)
}

/** Entrada, dois passos por definição (ler e abrir) e o placar. */
export function fiadaRoundSteps(round: FiadaRound): number[] {
  const lies = revealOrder(round).filter((o) => !o.truth)
    .flatMap(({ voterIds }) => (voterIds.length ? [LOOK_MS, OPEN_MS] : [EMPTY_MS, OPEN_MS * 0.75]))
  // Com muita gente tudo acelera junto, pra não cansar.
  const pace = Math.min(1, ALL_LIES_MS / Math.max(1, sum(lies)))
  return [INTRO_MS, ...lies.map((ms) => Math.round(ms * pace)), TRUTH_LOOK_MS, TRUTH_OPEN_MS]
}

/** Em que ponto da revelação está um passo. Passos: 0 entrada; 2k+1 mostra a
 *  definição k; 2k+2 abre; o último é o placar. */
export function revealAt(step: number, count: number): { shown: number; open: boolean; done: boolean } {
  return { shown: Math.min(count, Math.ceil(step / 2)) - 1, open: step > 0 && step % 2 === 0, done: step > count * 2 }
}

/** A melhor mentira (se houve) e o pódio, do terceiro ao primeiro. */
export const fiadaEndSteps = (hasLie: boolean) => [...(hasLie ? [5200] : []), 700, 1100, 1300]

export const fiadaRoundMs = (round: FiadaRound) => sum(fiadaRoundSteps(round)) + LAST_LOOK_MS
export const fiadaEndMs = (hasLie: boolean) => sum(fiadaEndSteps(hasLie)) + LAST_LOOK_MS
