import type { StopState } from '@/lib/game/modes/stop'
import type { StopRow } from '@/lib/game/modes/stop-rules'

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names[0])

/** Quem parou a rodada. */
export const stoppedLine = (stop: Pick<StopState, 'stoppedBy'>, nick: (id: string) => string) =>
  (stop.stoppedBy ? `${nick(stop.stoppedBy)} parou todo mundo` : 'Acabou o tempo')

/** O recado embaixo de uma resposta na conferência. */
export const answerNote = (row: StopRow, needed: number) =>
  (row.out === 'letra' ? 'Letra errada' : row.out === 'contestada' ? 'A galera derrubou'
    : row.against.length > 0 ? `${row.against.length} de ${needed} contra` : row.points === 5 ? 'Repetida' : '')

/** Os destaques do fim. */
export function endLines(stop: StopState, nick: (id: string) => string): string[] {
  const { fastest, bestRound } = stop.highlights ?? {}
  return [
    fastest && fastest.playerIds.length <= 2 && `Mais rápido no STOP: ${list(fastest.playerIds.map(nick))}, ${fastest.count} ${fastest.count === 1 ? 'vez' : 'vezes'}${fastest.playerIds.length > 1 ? ' cada' : ''}`,
    bestRound && `Melhor letra: ${nick(bestRound.playerId)}, ${bestRound.points} pontos no ${bestRound.letter}`,
  ].filter((line): line is string => !!line)
}
