import type { FiadaRound } from '@/lib/game/modes/conversa-fiada'

/** Os tempos da revelação. O celular espera por eles (TvHold) ou, sem TV, abre
 *  as definições no mesmo ritmo. */
const INTRO_MS = 1400
/** Carta fechada na mesa. */
const LOOK_MS = 1500
/** Aberta: carimbo, quem escreveu e quem caiu. */
const OPEN_MS = 3300
/** As que não enganaram ninguém caem juntas; cada carta pede mais um tempinho. */
const DUDS_LOOK_MS = 900
const DUDS_OPEN_MS = 1900
const DUD_MS = 170
const ALL_LIES_MS = 34_000
const TRUTH_LOOK_MS = 1900
const TRUTH_OPEN_MS = 4800
const LAST_LOOK_MS = 900

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

type Option = FiadaRound['options'][number]

/** Uma cena por mentira, da que enganou menos pra que enganou mais, e a
 *  verdadeira por último. Duas ou mais que não enganaram ninguém dividem a
 *  primeira cena. */
export function revealScenes(round: FiadaRound): Option[][] {
  const lies = round.options.filter((o) => !o.truth).sort((a, b) => a.voterIds.length - b.voterIds.length || a.number - b.number)
  const duds = lies.filter((o) => !o.voterIds.length)
  const together = duds.length > 1 ? [duds] : duds.map((o) => [o])
  return [...together, ...lies.filter((o) => o.voterIds.length).map((o) => [o]), round.options.filter((o) => o.truth)]
}

/** Entrada e dois passos por cena: a carta fechada e ela aberta. Depois, o placar. */
export function fiadaRoundSteps(round: FiadaRound): number[] {
  const lies = revealScenes(round).slice(0, -1).flatMap(({ length }) => (
    length > 1 ? [DUDS_LOOK_MS + length * DUD_MS, DUDS_OPEN_MS + length * DUD_MS] : [LOOK_MS, OPEN_MS]
  ))
  // Com muita gente tudo acelera junto, pra não cansar.
  const pace = Math.min(1, ALL_LIES_MS / Math.max(1, sum(lies)))
  return [INTRO_MS, ...lies.map((ms) => Math.round(ms * pace)), TRUTH_LOOK_MS, TRUTH_OPEN_MS]
}

/** Em que ponto está um passo: 0 é a entrada; 2k+1 mostra a cena k; 2k+2 abre
 *  ela; o último é o placar. */
export function revealAt(step: number, scenes: number): { shown: number; open: boolean; done: boolean } {
  return { shown: Math.min(scenes, Math.ceil(step / 2)) - 1, open: step > 0 && step % 2 === 0, done: step > scenes * 2 }
}

/** A melhor mentira (se houve) e o pódio, do terceiro ao primeiro. */
export const fiadaEndSteps = (hasLie: boolean) => [...(hasLie ? [6000] : []), 700, 1100, 1300]

export const fiadaRoundMs = (round: FiadaRound) => sum(fiadaRoundSteps(round)) + LAST_LOOK_MS
export const fiadaEndMs = (hasLie: boolean) => sum(fiadaEndSteps(hasLie)) + LAST_LOOK_MS
