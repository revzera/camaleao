import type { GameState } from '@/components/game/game-types'

type Result = NonNullable<GameState['result']>
type Reveal = NonNullable<Result['top10Reveal']>

/** Como a partida acabou, só pelo resultado: a TV e o celular contam o mesmo tempo. */
export type Top10Ending = 'doubt' | 'complete' | 'miss'

/** Quanto dura cada passo dos avisos em tela cheia. */
export const ACT_STEPS = {
  /** O soco com o grito, a resposta em suspense e o veredito. */
  doubt: [1700, 1700, 2600],
  /** Não respondeu a tempo. */
  miss: [2800],
  /** Saíram os 10 e veio outra lista. */
  newList: [3200],
  /** Saíram os 10 e a partida acabou. */
  complete: [2600],
}
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
export const actMs = (kind: keyof typeof ACT_STEPS) => sum(ACT_STEPS[kind])

const ITEM_MS = 700
/** O 3º, o 2º e o 1º demoram mais. */
const LAST_ITEMS_MS = [1000, 1300, 1700]
const BEFORE_CROWN_MS = 1700
const LAST_LOOK_MS = 900

/** A lista abrindo do 10º ao 1º e, no fim, a coroa. */
export function listSteps(items: number): number[] {
  const last = LAST_ITEMS_MS.slice(-items)
  return [...Array(Math.max(0, items - last.length)).fill(ITEM_MS), ...(items ? last : []), BEFORE_CROWN_MS]
}

export function endingOf({ targets, log }: Reveal): Top10Ending {
  const found = new Set(log.filter((a) => a.valid).map((a) => a.matchedItem))
  if (targets.length > 0 && targets.every((t) => found.has(t.id))) return 'complete'
  return log.at(-1)?.challengedBy ? 'doubt' : 'miss'
}

export function top10EndMs(reveal: Reveal | undefined): number {
  return reveal ? actMs(endingOf(reveal)) + sum(listSteps(reveal.targets.length)) + LAST_LOOK_MS : 0
}
