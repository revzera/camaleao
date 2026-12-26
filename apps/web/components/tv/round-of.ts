import type { GameState } from '@/components/game/game-types'

export function roundOf(game: GameState): string | null {
  const of = (n: number, total?: number | null) => (total ? `Rodada ${Math.min(n, total)} de ${total}` : `Rodada ${n}`)
  if (game.modeId === 'quem-sabe-mais' && typeof game.qsmCurrentRoundIndex === 'number') return of(game.qsmCurrentRoundIndex + 1, game.qsmRoundCount)
  if (game.modeId === 'who-knows-you' && game.currentRound) return of(game.currentRound, game.roundCount)
  if (game.fiada) return of(game.fiada.roundNumber, game.fiada.roundCount)
  if (game.phase === 'clueGiving' && typeof game.clueRound === 'number') return of(game.clueRound + 1)
  return null
}
