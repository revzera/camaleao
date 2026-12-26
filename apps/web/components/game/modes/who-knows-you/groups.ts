import { fuzzyMatch } from '@/lib/game/content/library/fuzzy-match'
import type { GameState } from '@/components/game/game-types'

type Round = NonNullable<GameState['currentRoundResult']>
type Team = Round['teamResults'][number]
type Answer = NonNullable<Team['playerAnswers']>[number]

/** Quem respondeu igual, mas fora do grupo que valeu. A mesma conta do servidor:
 *  letra trocada também combina, e em branco não combina com ninguém. */
export function sideGroups(answers: Answer[], matched: string[], type?: string): Answer[][] {
  const same = (a: string, b: string) => (type === 'player' ? a === b : fuzzyMatch(a, [{ id: 'x', names: [b] }]) !== null)
  const groups: Answer[][] = []
  for (const answer of answers) {
    if (matched.includes(answer.playerId) || !answer.value.trim()) continue
    const joins = groups.filter((g) => g.some((o) => same(o.value, answer.value) || same(answer.value, o.value)))
    for (const g of joins) groups.splice(groups.indexOf(g), 1)
    groups.push([...joins.flat(), answer])
  }
  return groups.filter((g) => g.length > 1).sort((a, b) => b.length - a.length)
}

/** Por que uma parte do time respondeu igual e não levou. */
export function ruleNote(team: Pick<Team, 'matchedIds' | 'pointsAwarded'>, sides: Answer[][]): string | null {
  const matched = team.matchedIds?.length ?? 0
  if (matched < 2) return null
  // No "melhores amigos" só vale o time inteiro.
  if (!team.pointsAwarded) return 'Só vale se o time todo combinar'
  if (sides.length === 0) return null
  return sides[0].length === matched ? 'Deu empate: só vale um grupo por time' : 'Só vale o maior grupo do time'
}
