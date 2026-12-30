import type { GameState } from '@/components/game/game-types'

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

export type QsmResult = NonNullable<GameState['qsmCurrentRoundResult']>

/** Os palpites abrem sozinhos, do menor pro maior. */
const FIRST_DROP_MS = 900
const PER_DROP_MS = 550
const ALL_DROPS_MS = 4500
/** O último palpite pousa antes de a resposta sair. */
const LAND_MS = 1000
const INTRO_MS = 1200
const PER_PASS_MS = 550
const ALL_PASSES_MS = 4000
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

/** A ordem em que os palpites abrem: do menor pro maior. Sem palpite não abre nada. */
export const dropOrder = ({ playerResults }: QsmResult): string[] =>
  playerResults.filter((r) => r.guess !== null).sort((a, b) => a.guess! - b.guess!).map((r) => r.playerId)

/** Na final os palpites já estavam na mesa, durante as apostas. */
const dropsOf = (result: QsmResult) => (result.bets ? 0 : dropOrder(result).length)

/** Quanto falta até a resposta aparecer. */
export const qsmAnswerMs = (result: QsmResult) => sum(qsmRoundSteps(result).slice(0, dropsOf(result) + passesOf(result) + 3))

/** O que está na tela em cada passo: o celular e a TV contam a mesma história. */
export function qsmMoment(result: QsmResult, step: number) {
  const passes = passesOf(result)
  const drops = dropsOf(result)
  const s = step - drops
  const landed = new Set(dropOrder(result).slice(0, drops ? step : undefined))
  return {
    landed,
    /** A resposta está subindo, e já passou por `passed` palpites diferentes. */
    traveling: s >= 1,
    passed: Math.max(0, Math.min(passes, s - 1)),
    hesitating: s === passes + 2,
    shown: s >= passes + 3,
    paid: s >= passes + 4,
    betting: s >= passes + 5,
  }
}

export function qsmRoundSteps(result: QsmResult): number[] {
  const passes = passesOf(result)
  const drops = dropsOf(result)
  return [
    ...Array.from({ length: drops }, (_, i) => (i === 0 ? FIRST_DROP_MS : Math.min(PER_DROP_MS, ALL_DROPS_MS / drops))),
    LAND_MS, INTRO_MS,
    ...Array<number>(passes).fill(Math.min(PER_PASS_MS, ALL_PASSES_MS / Math.max(1, passes))),
    HESITATE_MS, OPEN_MS, COINS_MS,
    ...(result.bets?.length ? [BETS_MS] : []),
  ]
}

/** Terceiro lugar, segundo lugar e a coroa. */
export const QSM_END_STEPS = [900, 1300, 1700]

export const qsmRoundMs = (result: QsmResult) => sum(qsmRoundSteps(result)) + LAST_LOOK_MS
export const QSM_END_MS = sum(QSM_END_STEPS) + LAST_LOOK_MS
