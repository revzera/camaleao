import type { RankRound, RankState } from '@/lib/game/modes/ranking-maluco'
import { FULL_POINTS, RANK_SIZE } from '@/lib/game/modes/ranking-maluco-rules'

type Nick = (id: string) => string
const mid = (name: string) => (name === 'Você' ? 'você' : name)
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${mid(names.at(-1)!)}` : names[0])

/** O que dizer da rodada, numa frase. */
export function verdictOf(round: RankRound, nick: Nick): string {
  const ids = Object.keys(round.points)
  if (ids.length === 0) return 'Ninguém arriscou'
  const best = Math.max(...ids.map((id) => round.points[id]))
  const owner = mid(nick(round.ownerId))
  if (best === 0) return `Ninguém conhece ${owner}`
  const who = ids.filter((id) => round.points[id] === best)
  if (best === FULL_POINTS) return who.length > 3 ? `${who.length} cravaram as cinco: ${FULL_POINTS} pra cada!` : `${list(who.map(nick))} ${who.length > 1 ? `cravaram as cinco: ${FULL_POINTS} pra cada!` : `cravou as cinco: leva ${FULL_POINTS}!`}`
  if (who.length > 3) return `${who.length} acertaram ${best} de ${RANK_SIZE}`
  return `${list(who.map(nick))} ${who.length > 1 ? 'acertaram' : 'acertou'} mais sobre ${owner}`
}

/** O mesmo resultado, do lado de quem está na berlinda. */
export function knownLine(round: RankRound): string | null {
  const points = Object.values(round.points)
  if (points.length === 0 || round.ownerPoints === null) return null
  if (points.every((n) => n === 0)) return 'Ninguém te conhece'
  if (round.ownerPoints >= 3) return 'A galera te conhece'
  return round.ownerPoints > 0 ? 'Te conhecem mais ou menos' : 'Quase ninguém te conhece'
}

/** De onde vem o ponto de quem está na berlinda. */
export function ownerLine(round: RankRound, nick: Nick): string | null {
  if (round.ownerPoints === null || Object.keys(round.points).length === 0) return null
  const who = nick(round.ownerId)
  return `${who} leva a média ${who === 'Você' ? 'da galera' : 'de vocês'}: ${round.ownerPoints > 0 ? '+' : ''}${round.ownerPoints}`
}

/** Os destaques do fim. Com muita gente empatada não é destaque de ninguém. */
export function endLines({ highlights }: RankState, nick: Nick): string[] {
  const lines: string[] = []
  const all = highlights?.knowsAll
  if (all && all.playerIds.length <= 3) lines.push(`${list(all.playerIds.map(nick))} ${all.playerIds.length > 1 ? 'acertaram' : 'acertou'} mais: ${all.count} ${all.count === 1 ? 'posição' : 'posições'}`)
  const book = highlights?.openBook
  if (book) lines.push(`${nick(book.playerId)} é um livro aberto: foi quem a galera mais acertou`)
  return lines
}

export const skippedLine = (skipped: RankState['skipped']) =>
  (skipped ? `${skipped === 'saiu' ? 'A pessoa da berlinda saiu' : 'A vez passou'}. Aquela rodada não valeu.` : null)
