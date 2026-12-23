/** Rodada (a partir de 0) da posição `index`: quantas vezes aquele jogador já
 *  apareceu antes na ordem. Continua certa depois que alguém sai. */
export function roundOfTurn(turnOrder: string[], index: number): number {
  if (turnOrder.length === 0) return 0
  const i = Math.min(index, turnOrder.length - 1)
  return turnOrder.slice(0, i).filter((id) => id === turnOrder[i]).length
}
