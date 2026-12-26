export interface OncaRound {
  cardId: string
  text: string
  theme: string
  /** Um voto de cada pessoa na primeira votação. É a que vale pros prêmios. */
  votes: Record<string, string>
  /** Só quando houve revota: os votos dela. Vazio se ninguém votou de novo. */
  revote?: Record<string, string>
  /** Meias cartas que cada pessoa levou: 2 = carta inteira, 1 = meia. */
  shares: Record<string, number>
}

export type OncaAwardId = 'narcisista' | 'perseguidor' | 'maria' | 'do-contra' | 'santinho' | 'indeciso'

export interface OncaAward {
  id: OncaAwardId
  /** Mais de um quando empata. */
  playerIds: string[]
  /** O número que rendeu o prêmio (votos em si, trocas...). */
  count: number
  /** Só no Perseguidor com um dono: quem foi perseguido. */
  targetId?: string
}

export function tally(votes: Record<string, string>): Map<string, number> {
  const counts = new Map<string, number>()
  for (const target of Object.values(votes)) counts.set(target, (counts.get(target) ?? 0) + 1)
  return counts
}

/** Os mais votados, em qualquer quantidade. Vazio se ninguém votou. */
export function mostVoted(votes: Record<string, string>): string[] {
  const counts = tally(votes)
  if (counts.size === 0) return []
  const max = Math.max(...counts.values())
  return [...counts].filter(([, n]) => n === max).map(([id]) => id)
}

/** Os votos que decidiram a carta: os da revota, se alguém votou nela. */
export function decidingVotes(round: Pick<OncaRound, 'votes' | 'revote'>): Record<string, string> {
  return round.revote && Object.keys(round.revote).length > 0 ? round.revote : round.votes
}

/** Todo mundo na mesma pessoa. Com menos de três votos não é façanha. */
export function isUnanimous(round: Pick<OncaRound, 'votes' | 'revote'>): boolean {
  const targets = Object.values(decidingVotes(round))
  return targets.length > 2 && new Set(targets).size === 1
}

export function listNames(names: string[]): string {
  if (names.length > 3) return `${names.length} pessoas`
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names[0] ?? ''
}

/** Por que a carta foi pra revota e o que ela mudou. Null se não teve revota. */
export function tieNote(round: Pick<OncaRound, 'votes' | 'revote' | 'shares'>, nick: (id: string) => string): string | null {
  const tied = mostVoted(round.votes)
  if (!round.revote || tied.length < 2) return null
  const n = tally(round.votes).get(tied[0])
  const tie = `Empate com ${n} ${n === 1 ? 'voto' : 'votos'}: ${listNames(tied.map(nick))}.`
  if (Object.keys(round.revote).length === 0) return `${tie} Ninguém votou na revota.`
  const out = tied.filter((id) => !round.shares[id])
  if (out.length === 0) return `${tie} Na revota, empatou de novo.`
  return `${tie} Na revota, ${listNames(out.map(nick))} ${out.length === 1 ? 'ficou' : 'ficaram'} de fora.`
}

/** Prêmio só sai se o critério aconteceu e não vale pra todo mundo. */
export function computeAwards(
  playerIds: string[],
  rounds: OncaRound[],
  switches: Record<string, number>,
): OncaAward[] {
  const awards: OncaAward[] = []
  const zero = () => Object.fromEntries(playerIds.map((id) => [id, 0])) as Record<string, number>

  function give(id: OncaAwardId, score: Record<string, number>, atLeast: number): OncaAward | null {
    const best = Math.max(0, ...playerIds.map((p) => score[p] ?? 0))
    if (best < atLeast) return null
    const winners = playerIds.filter((p) => (score[p] ?? 0) === best)
    if (winners.length === playerIds.length) return null
    const award: OncaAward = { id, playerIds: winners, count: best }
    awards.push(award)
    return award
  }

  const self = zero()
  const withMajority = zero()
  const alone = zero()
  const received = zero()
  const pairs: Record<string, Record<string, number>> = {}

  for (const { votes } of rounds) {
    const counts = tally(votes)
    const top = mostVoted(votes)
    for (const [voter, target] of Object.entries(votes)) {
      if (target in received) received[target] += 1
      if (!(voter in self)) continue
      if (voter === target) self[voter] += 1
      else {
        pairs[voter] ??= {}
        pairs[voter][target] = (pairs[voter][target] ?? 0) + 1
      }
      // Maioria é um líder só, com mais de um voto: empate não tem maioria.
      if (top.length === 1 && top[0] === target && counts.get(target)! > 1) withMajority[voter] += 1
      if (counts.get(target) === 1) alone[voter] += 1
    }
  }

  give('narcisista', self, 1)

  const obsession = zero()
  for (const p of playerIds) obsession[p] = Math.max(0, ...Object.values(pairs[p] ?? {}))
  const stalker = give('perseguidor', obsession, 2)
  if (stalker?.playerIds.length === 1) {
    const targets = Object.entries(pairs[stalker.playerIds[0]]).filter(([, n]) => n === stalker.count)
    if (targets.length === 1) stalker.targetId = targets[0][0]
  }

  give('maria', withMajority, 1)
  give('do-contra', alone, 1)

  if (rounds.length > 0) {
    const fewest = Math.min(...playerIds.map((p) => received[p]))
    const saints = playerIds.filter((p) => received[p] === fewest)
    if (saints.length < playerIds.length) awards.push({ id: 'santinho', playerIds: saints, count: fewest })
  }

  give('indeciso', switches, 1)
  return awards
}
