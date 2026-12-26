// Os tempos da revelação do Na Medida. O celular espera por eles quando a TV
// está ligada, por isso ficam fora da cena.

const FIRST_MS = 700
const PER_NEEDLE_MS = 450
const ALL_NEEDLES_MS = 3600
const SUSPENSE_MS = 1900
/** A tampa abrindo. O CSS usa o mesmo tempo. */
const LID_MS = 1300
/** O ponteiro crava e estoura, ou desaba. Os pontos esperam. */
const NAIL_MS = 1100
const LAST_LOOK_MS = 1200

/** Os ponteiros entram um por um, a tampa treme, abre, o ponteiro
 *  crava, e só então os pontos. */
export function medidaRoundSteps(needles: number): number[] {
  const enter = needles > 0
    ? [FIRST_MS, ...Array<number>(needles - 1).fill(Math.min(PER_NEEDLE_MS, ALL_NEEDLES_MS / needles))]
    : []
  return [...enter, SUSPENSE_MS, LID_MS, NAIL_MS]
}

/** O que está na tela em cada passo de `medidaRoundSteps`. */
export function medidaStage(step: number, needles: number) {
  return { shown: Math.min(step, needles), suspense: step === needles, opened: step > needles, judged: step > needles + 1, scored: step > needles + 2 }
}

export const medidaRoundMs = (needles: number) => medidaRoundSteps(needles).reduce((a, b) => a + b, 0) + LAST_LOOK_MS
export const MEDIDA_END_MS = 2600
