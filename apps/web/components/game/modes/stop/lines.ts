import type { StopState } from '@/lib/game/modes/stop'

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names[0])

/** Quem parou a rodada. */
export const stoppedLine = (stop: Pick<StopState, 'stoppedBy'>, nick: (id: string) => string) =>
  (stop.stoppedBy ? `${nick(stop.stoppedBy)} parou todo mundo` : 'Acabou o tempo')

/** Os destaques do fim. */
export function endLines(stop: StopState, nick: (id: string) => string): string[] {
  const { fastest, bestRound } = stop.highlights ?? {}
  return [
    fastest && fastest.playerIds.length <= 3 && `Mais rápido no STOP: ${list(fastest.playerIds.map(nick))}, ${fastest.count} ${fastest.count === 1 ? 'vez' : 'vezes'}`,
    bestRound && `Melhor letra: ${nick(bestRound.playerId)}, ${bestRound.points} pontos no ${bestRound.letter}`,
  ].filter((line): line is string => !!line)
}
