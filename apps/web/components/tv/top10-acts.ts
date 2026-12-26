import type { GameState } from '@/components/game/game-types'
import { endingOf } from './top10-timing'

/** O que ganha a tela inteira. Sai só da diferença entre dois estados públicos. */
export type Top10Act = { key: string } & (
  | {
      kind: 'doubt'
      order: number
      authorId: string
      text: string
      valid: boolean
      /** Certa, mas já tinham falado. Só dá pra saber no fim da partida. */
      repeated?: boolean
      /** O estado público não diz quem duvidou: aparece só quando dá pra saber. */
      challengerId: string | null
      loserId: string | null
    }
  | { kind: 'miss'; loserId: string | null }
  | { kind: 'newList' }
  | { kind: 'complete'; authorId: string; text: string }
)

function whoLost(before: GameState, now: GameState): string[] {
  const was = before.livesByPlayer ?? {}
  const is = now.livesByPlayer ?? {}
  // Quem saiu da sala também zera as vidas, mas não errou nada.
  return now.players.map((p) => p.id).filter((id) => id in was && (is[id] ?? 0) < was[id])
}

export function nextAct(before: GameState, now: GameState): Top10Act | null {
  if ((now.top10ListNumber ?? 1) > (before.top10ListNumber ?? 1)) return { kind: 'newList', key: `list-${now.top10ListNumber}` }
  const losers = whoLost(before, now)
  // Se a TV ficou sem notícia e perdeu mais de um, conta só o último.
  const answer = now.answers.filter((a) => a.challenged && !before.answers.some((b) => b.order === a.order && b.challenged)).at(-1)
  if (answer) {
    const others = losers.filter((id) => id !== answer.playerId)
    const challengerId = answer.valid && others.length === 1 ? others[0] : null
    return {
      kind: 'doubt', key: `doubt-${answer.order}`, order: answer.order, authorId: answer.playerId, text: answer.text,
      valid: !!answer.valid, challengerId, loserId: answer.valid ? challengerId : answer.playerId,
    }
  }
  if (losers.length > 0) return { kind: 'miss', key: `miss-${losers[0]}-${now.livesByPlayer?.[losers[0]]}`, loserId: losers[0] }
  return null
}

/** O lance que acabou a partida, antes de a lista abrir. */
export function lastAct(before: GameState | null, now: GameState): Top10Act | null {
  const reveal = now.result?.top10Reveal
  if (!reveal) return null
  const ending = endingOf(reveal)
  const last = reveal.log.at(-1)
  if (ending === 'complete' && last) return { kind: 'complete', key: 'end', authorId: last.playerId, text: last.text }
  const seen = before?.answers.some((a) => a.order === last?.order && a.challenged)
  if (ending === 'doubt' && last && !seen) {
    return {
      kind: 'doubt', key: 'end', order: last.order, authorId: last.playerId, text: last.text, valid: last.valid,
      repeated: !last.valid && last.matchedItem !== null,
      challengerId: last.challengedBy, loserId: last.valid ? last.challengedBy : last.playerId,
    }
  }
  return { kind: 'miss', key: 'end', loserId: (before && whoLost(before, now)[0]) ?? null }
}
