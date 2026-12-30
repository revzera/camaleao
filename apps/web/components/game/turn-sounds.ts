import { useEffect, useRef } from 'react'
import type { GameState } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'

interface Arrival { id: string; by: string; sound: GameSound }

const each = (ids: readonly string[] | null | undefined, sound: GameSound): Arrival[] => (ids ?? []).map((id) => ({ id, by: id, sound }))

/** O que já chegou de cada pessoa nesta etapa, e o som que combina com isso.
 *  `key` muda a cada etapa: o que veio da anterior não conta. */
function arrivalsOf(game: GameState): { key: string; list: Arrival[] } | null {
  const { phase, fiada, medida, rank, onca, pistas, whoAmI } = game
  const at = (step: string | number | null | undefined, list: Arrival[]) => ({ key: `${game.id}|${phase}|${step ?? ''}`, list })
  switch (phase) {
    case 'clueGiving':
      return at('', game.clues.map((c) => ({ id: `${c.order}`, by: c.playerId, sound: c.text === '—' ? 'tique' : 'lapis' })))
    case 'voting': return at(game.votingRound, each(game.votedPlayerIds, 'urna'))
    case 'teamAnswering': return at(game.currentRound, each(game.answeredPlayerIds, 'lapis'))
    case 'betting': return at(game.qsmCurrentRoundIndex, each(game.qsmBettedPlayerIds, 'ficha'))
    case 'answering':
      if (fiada) return at(fiada.moment, each(fiada.doneIds, 'lapis'))
      return game.modeId === 'quem-sabe-mais'
        ? at(game.qsmCurrentRoundIndex, each(game.qsmAnsweredPlayerIds, 'trava'))
        : at(game.top10ListNumber, game.answers.map((a) => ({ id: `${a.order}`, by: a.playerId, sound: 'carta' })))
    case 'cardVoting':
      if (fiada) return at(fiada.moment, each(fiada.doneIds, 'urna'))
      return onca ? at(onca.ballot, each(onca.votedPlayerIds, 'entrega')) : null
    case 'medidaGuess': return medida ? at(medida.moment, each(medida.confirmedIds, 'catraca')) : null
    case 'rankWrite': return rank ? at(rank.moment, each(rank.sentIds, 'lapis')) : null
    case 'rankOrder': return rank ? at(rank.moment, each(rank.sentIds, 'empilha')) : null
    case 'clueGuessing':
      return pistas ? at(`${pistas.cardNumber}.${pistas.clues.length}`, pistas.guesses.map((g, i) => ({ id: `${i}`, by: g.playerId, sound: g.text === null ? 'tique' : 'chute' }))) : null
    case 'characterAssign': {
      const assign = whoAmI?.assign
      if (!assign) return null
      return assign.method === 'vote'
        ? at(assign.targetId, each(assign.votedIds, 'urna'))
        : at('', each((whoAmI.playerIds ?? []).filter((id) => !assign.waitingIds.includes(id)), 'lapis'))
    }
    case 'discussion': {
      if (!whoAmI) return null
      const solved = new Set(whoAmI.solved.map((s) => s.playerId))
      return at('', Object.entries(whoAmI.attempts).flatMap(([by, n]) =>
        Array.from({ length: n }, (_, i): Arrival => ({ id: `${by}.${i}`, by, sound: solved.has(by) && i === n - 1 ? 'testa' : 'errou' }))))
    }
    default: return null
  }
}

/** Nestes a TV conta a jogada com a cena dela, e o som vai junto. */
const TV_TELLS = (game: GameState) => (game.phase === 'answering' && game.modeId === 'top10-duvido') || (game.phase === 'discussion' && !!game.whoAmI)

/**
 * Um som baixinho a cada voto, palpite ou resposta que chega, em todos os modos.
 * Quem toca pra mesa (`shared`) ouve todos; os outros, só a confirmação do seu.
 */
export function useTurnSounds(game: GameState | null, play: (sound: GameSound) => void, { meId, shared }: { meId?: string; shared: boolean }) {
  const now = game && (meId || !TV_TELLS(game)) ? arrivalsOf(game) : null
  const seen = useRef(now)
  useEffect(() => {
    const before = seen.current
    seen.current = now
    if (!now || before?.key !== now.key) return
    const had = new Set(before.list.map((a) => a.id))
    const fresh = now.list.findLast((a) => !had.has(a.id) && (shared || a.by === meId))
    if (fresh) play(fresh.sound)
  })
}
