import { LEILAO_TEAMS, type LeilaoBid, type LeilaoResult } from '@/lib/game/modes/quem-da-menos-rules'
import type { LeilaoState } from '@/lib/game/modes/quem-da-menos'

type Nick = (id: string) => string
export const clues = (n: number) => `${n} ${n === 1 ? 'dica' : 'dicas'}`

/** O balão de um lance. */
export const bidLine = (bid: LeilaoBid) => (bid.n === null ? 'Duvido!' : `A gente faz em ${bid.n}`)

/** O grito da revelação. `nick` pode devolver "Você". */
export const shoutLine = (r: LeilaoResult, nick: Nick) => `${nick(r.pivotId)} ${r.hitAt !== null ? 'acertou!' : 'não acertou!'}`
export const pointLine = (r: LeilaoResult) => `Ponto do time ${LEILAO_TEAMS[r.won].name}`
export function howLine(r: LeilaoResult): string {
  if (r.hitAt !== null) return r.hitAt === r.of ? `Foi na última: ${r.of === 1 ? 'só tinha 1 dica' : `${r.hitAt} de ${r.of} dicas`}.` : `Foi na dica ${r.hitAt} de ${r.of}.`
  return `O time ${LEILAO_TEAMS[r.side].name} tinha ${clues(r.of)} e não conseguiu.`
}

/** Os destaques do fim. */
export function endLines(leilao: LeilaoState, nick: Nick): string[] {
  const { best, doubts = [0, 0] } = leilao.highlights ?? {}
  const top = Math.max(...doubts)
  return [
    best && `Melhor acerto: ${nick(best.pivotId)}, “${best.word}” com ${clues(best.hitAt!)}`,
    top > 0 && doubts[0] !== doubts[1] && `Time ${LEILAO_TEAMS[doubts[0] > doubts[1] ? 0 : 1].name} duvidou bem: ${top} ${top === 1 ? 'ponto' : 'pontos'} no erro do outro`,
  ].filter((line): line is string => !!line)
}
