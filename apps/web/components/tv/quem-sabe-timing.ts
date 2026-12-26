import type { GameState } from '@/components/game/game-types'

export type QsmResult = NonNullable<GameState['qsmCurrentRoundResult']>

/** O último palpite pousa antes de a resposta sair. */
const LAND_MS = 1200
const INTRO_MS = 1200
const PER_PASS_MS = 650
const ALL_PASSES_MS = 5000
/** A resposta para e treme, antes de virar. */
const HESITATE_MS = 1300
const OPEN_MS = 1700
const COINS_MS = 1900
/** As moedas caem na mesa; aí o certo devolve em dobro e o errado engole. */
export const BETS_STEPS = [1700]
const BETS_MS = 3300
const LAST_LOOK_MS = 900

/** Por quantos palpites a resposta passa até parar. Iguais contam uma vez. */
export function passesOf({ answer, playerResults }: QsmResult): number {
  return new Set(playerResults.map((r) => r.guess).filter((g) => g !== null && answer !== null && g <= answer)).size
}

export function qsmRoundSteps(result: QsmResult): number[] {
  const passes = passesOf(result)
  return [
    LAND_MS, INTRO_MS,
    ...Array<number>(passes).fill(Math.min(PER_PASS_MS, ALL_PASSES_MS / Math.max(1, passes))),
    HESITATE_MS, OPEN_MS, COINS_MS,
    ...(result.bets?.length ? [BETS_MS] : []),
  ]
}

/** Terceiro lugar, segundo lugar e a coroa. */
export const QSM_END_STEPS = [900, 1300, 1700]

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
export const qsmRoundMs = (result: QsmResult) => sum(qsmRoundSteps(result)) + LAST_LOOK_MS
export const QSM_END_MS = sum(QSM_END_STEPS) + LAST_LOOK_MS
