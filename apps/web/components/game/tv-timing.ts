import type { OncaRound } from './game-types'
import type { PistasState } from '@/lib/game/modes/pistas'
import { walkMs } from '@/components/game/modes/pistas/board-walk'

/** Modos com cena própria na TV. Só neles o celular vira controle; nos outros
 *  ele funciona como se não houvesse TV. */
export const TV_SCENE_MODES = ['amigo-da-onca', 'pistas']

/** Os tempos da TV ficam aqui porque o celular espera por eles: ele só mostra
 *  o resultado depois que a TV terminou de revelar. */
const SUSPENSE_MS = 2000
const WINNER_MS = 1900
const PER_VOTE_MS = 550
const ALL_VOTES_MS = 6000
const LAST_LOOK_MS = 900

/** Suspense, quem levou, e as setas uma a uma. */
export function oncaRoundSteps(round: OncaRound): number[] {
  const votes = Object.keys(round.votes).length
  return [SUSPENSE_MS, WINNER_MS, ...Array(votes).fill(Math.min(PER_VOTE_MS, ALL_VOTES_MS / Math.max(1, votes)))]
}
export const oncaEndSteps = (awards: number) => (awards ? [700, ...Array(awards).fill(2400)] : [])

/** A resposta sozinha na tela, antes do tabuleiro. */
export const ANSWER_MS = 2800

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
export const oncaRoundMs = (round: OncaRound) => sum(oncaRoundSteps(round)) + LAST_LOOK_MS
export const oncaEndMs = (awards: number) => sum(oncaEndSteps(awards)) + LAST_LOOK_MS
export const pistasBoardMs = ({ goal, scores, outcome, activePlayerIds }: PistasState) =>
  ANSWER_MS + (outcome ? walkMs(goal, scores, outcome.before, activePlayerIds) : 0) + LAST_LOOK_MS
export const PISTAS_END_MS = 3000
