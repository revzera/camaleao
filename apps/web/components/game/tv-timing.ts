import type { OncaRound } from './game-types'
import { decidingVotes, isUnanimous } from '@/lib/game/modes/amigo-da-onca-awards'
import type { PistasState } from '@/lib/game/modes/pistas'
import { walkMs } from '@/components/game/modes/pistas/board-walk'

/** Modos com cena própria na TV. Só neles o celular vira controle; nos outros
 *  ele funciona como se não houvesse TV. */
export const TV_SCENE_MODES = ['amigo-da-onca', 'pistas', 'quem-sabe-mais', 'word-hint', 'hidden-name', 'top10-duvido', 'conversa-fiada', 'na-medida', 'ranking-maluco', 'stop', 'quem-da-menos', 'who-knows-you', 'who-am-i']

/** Os tempos da TV ficam aqui porque o celular espera por eles: ele só mostra
 *  o resultado depois que a TV terminou de revelar. */
const SUSPENSE_MS = 2000
/** O rosto pula da votação pra cima da carta. */
const JUMP_MS = 1900
const PER_GROUP_MS = 1100
const ALL_GROUPS_MS = 5500
/** A patada, quando a votação foi unânime. */
const CLAW_MS = 1500
const LAST_LOOK_MS = 900

/** Suspense, o pulo até a carta e, por pessoa votada, a lista de quem votou nela. */
export function oncaRoundSteps(round: OncaRound): number[] {
  const groups = new Set(Object.values(decidingVotes(round))).size
  return [SUSPENSE_MS, JUMP_MS, ...Array(groups).fill(Math.min(PER_GROUP_MS, ALL_GROUPS_MS / Math.max(1, groups))), ...(isUnanimous(round) ? [CLAW_MS] : [])]
}
export const oncaEndSteps = (awards: number) => (awards ? [700, ...Array(awards).fill(2400)] : [])

/** A onça põe a coroa e só então entra o nome. */
const CROWN_MS = 1400

/** A resposta sozinha na tela, antes do tabuleiro. */
export const ANSWER_MS = 2800

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
export const oncaRoundMs = (round: OncaRound) => sum(oncaRoundSteps(round)) + LAST_LOOK_MS
export const oncaEndMs = (awards: number) => sum(oncaEndSteps(awards)) + CROWN_MS + LAST_LOOK_MS
export const pistasBoardMs = ({ goal, scores, outcome, activePlayerIds }: PistasState) =>
  ANSWER_MS + (outcome ? walkMs(goal, scores, outcome.before, activePlayerIds, outcome.doubled ? outcome.winnerId : null) : 0) + LAST_LOOK_MS
export const PISTAS_END_MS = 3000
