import { RANK_SIZE } from '@/lib/game/modes/ranking-maluco-rules'

// Os tempos da revelação do Ranking Maluco. O celular espera por eles quando a
// TV está ligada, por isso ficam fora da cena.

/** Do 5º ao 1º: o último demora mais. */
const OPEN_MS = [1100, 1500, 1500, 1500, 2400]
/** O 1º na tela antes de os pontos caírem. */
const POINTS_MS = 1500
const LAST_LOOK_MS = 1200

export const RANK_STEPS = [...OPEN_MS, POINTS_MS]
export const RANK_ROUND_MS = RANK_STEPS.reduce((a, b) => a + b, 0) + LAST_LOOK_MS
export const RANK_END_MS = 3000

/** O que está na tela em cada passo de `RANK_STEPS`. */
export function rankStage(step: number) {
  const opened = Math.min(step, RANK_SIZE)
  return {
    /** A posição já abriu? A 0 é o 1º lugar. */
    isOpen: (place: number) => place >= RANK_SIZE - opened,
    /** A que acabou de abrir. */
    latest: opened > 0 && step <= RANK_SIZE ? RANK_SIZE - opened : null,
    suspense: step === RANK_SIZE - 1,
    scored: step > RANK_SIZE,
  }
}
