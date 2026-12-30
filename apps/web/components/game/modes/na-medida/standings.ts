import type { Player } from '@/components/game/game-types'
import type { MedidaRound, MedidaState } from '@/lib/game/modes/na-medida'
import { BULLSEYE } from '@/lib/game/modes/na-medida-rules'

/** Quem ainda está na partida, do maior placar pro menor. Quem empata divide a posição. */
export function standings<P extends Pick<Player, 'id'>>(medida: Pick<MedidaState, 'scores' | 'activePlayerIds'>, players: P[]) {
  const score = (id: string) => medida.scores[id] ?? 0
  const rows = players.filter((p) => medida.activePlayerIds.includes(p.id)).sort((a, b) => score(b.id) - score(a.id))
  return rows.map((player) => ({
    player, score: score(player.id), place: rows.filter((o) => score(o.id) > score(player.id)).length + 1,
  }))
}

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names[0])

/** Quem mais acertou na mosca. Com muita gente empatada não é destaque de ninguém. */
export function bullseyeLine(medida: MedidaState, nick: (id: string) => string): string | null {
  const best = medida.highlights?.bullseyes
  if (!best || best.playerIds.length > 3) return null
  return `Mais na mosca: ${list(best.playerIds.map(nick))}, ${best.count} ${best.count === 1 ? 'vez' : 'vezes'}`
}

/** De onde vem o ponto do Medidor. */
export function medidorLine(round: MedidaRound, nick: (id: string) => string): string | null {
  if (round.medidorPoints === null || Object.keys(round.guesses).length === 0) return null
  const who = nick(round.medidorId)
  return `${who} leva a média ${who === 'Você' ? 'da galera' : 'de vocês'}: ${round.medidorPoints > 0 ? '+' : ''}${round.medidorPoints}`
}

/** O que dizer da rodada, numa frase. */
export function verdictOf(round: MedidaRound, nick: (id: string) => string): string {
  const hits = Object.keys(round.points).filter((id) => round.points[id] === BULLSEYE)
  if (hits.length > 3) return `${hits.length} na mosca!`
  if (hits.length > 0) {
    return `Na mosca: ${list(hits.map(nick))}!`
  }
  if (Object.keys(round.guesses).length === 0) return 'Ninguém marcou'
  return Object.values(round.points).some((n) => n > 0) ? 'Chegaram perto' : 'Ninguém chegou perto'
}
