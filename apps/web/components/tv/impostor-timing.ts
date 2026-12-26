import type { GameState } from '@/components/game/game-types'

/** Cada passo da revelação dos modos de impostor, na ordem em que a TV mostra. */
export type Beat = 'spot' | 'tie' | 'ask' | 'verdict' | 'guess' | 'answer' | 'truth'

export const BEAT_MS: Record<Beat, number> = { spot: 3600, tie: 2400, ask: 1700, verdict: 2200, guess: 2000, answer: 2600, truth: 2800 }
const LAST_LOOK_MS = 900

/** Pego na regra "Última chance": a TV conta quem foi antes de abrir o palpite. */
export const CAUGHT_BEATS: Beat[] = ['spot', 'ask', 'verdict']

export function revealBeats({ result, guesserId }: Pick<GameState, 'result' | 'guesserId'>): Beat[] {
  if (!result || result.winner === 'none') return []
  // Com palpite, o holofote já rodou na fase anterior.
  const shown = guesserId ?? result.eliminatedId
  const start: Beat[] = guesserId ? ['guess', 'answer'] : shown ? CAUGHT_BEATS : ['spot', 'tie']
  return result.impostorIds.some((id) => id !== shown) ? [...start, 'truth'] : start
}

const total = (beats: Beat[]) => (beats.length ? beats.reduce((ms, b) => ms + BEAT_MS[b], LAST_LOOK_MS) : 0)
/** Quanto o celular espera pela TV. */
export const caughtMs = () => total(CAUGHT_BEATS)
export const impostorRevealMs = (game: Pick<GameState, 'result' | 'guesserId'>) => total(revealBeats(game))

const HOPS = 18
const SLOWER = 1.13
const LAND_MS = 700
const FIRST_MS = ((BEAT_MS.spot - LAND_MS) * (SLOWER - 1)) / (SLOWER ** HOPS - 1)
/** O holofote pula de rosto em rosto, cada vez mais devagar, e sobra um tempo parado. */
export const HOP_MS = Array.from({ length: HOPS }, (_, i) => FIRST_MS * SLOWER ** i)
/** Em quem a luz está depois de `hop` pulos: anda em fila e termina no alvo. */
export const hopAt = (hop: number, target: number, people: number) => (((target - (HOPS - hop)) % people) + people) % people
