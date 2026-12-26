/** O servidor só conhece os ids: o nome entra na hora de mostrar. */
export const ONE_LEFT = 'Só sobrou uma pessoa'

export function top10Reason(reason: string, winners: { nick: string }[]): string {
  return reason === ONE_LEFT && winners.length === 1 ? `Só sobrou ${winners[0].nick}` : reason
}
