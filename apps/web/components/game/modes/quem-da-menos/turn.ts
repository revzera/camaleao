import type { GameState } from '@/components/game/game-types'

/** É hora do meu time dar o lance ou as dicas? O pivô só escuta. */
export function leilaoTurn({ phase, leilao }: Pick<GameState, 'phase' | 'leilao'>, playerId: string): boolean {
  const side = phase === 'leilaoBid' ? leilao?.turn : phase === 'leilaoClue' ? leilao?.playing?.side : null
  const team = side == null ? null : leilao!.teams[side]
  return !!team && team.pivotId !== playerId && team.playerIds.includes(playerId)
}
