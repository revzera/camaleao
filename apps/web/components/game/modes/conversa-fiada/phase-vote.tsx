'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import type { GameState } from '@/components/game/game-types'
import type { FiadaState } from '@/lib/game/modes/conversa-fiada'
import { VOTE_SEC } from '@/lib/game/modes/conversa-fiada-rules'
import { FiadaWord, type SendFiada } from './parts'
import { useMyFiada } from './use-my-fiada'

export function PhaseFiadaVote({ gameId, game, fiada, currentPlayerId, isHost, loading, onMove }: {
  gameId: string
  game: GameState
  fiada: FiadaState
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: SendFiada
}) {
  const mine = useMyFiada(gameId, String(fiada.doneIds.includes(currentPlayerId)))
  const [picked, setPicked] = useState<number | null>(null)
  const vote = picked ?? mine?.vote ?? null
  const canVote = fiada.expectedIds.includes(currentPlayerId)

  async function choose(option: number) {
    if (option === vote) return
    const previous = picked
    setPicked(option)
    if (!(await onMove({ move: 'vote', moment: fiada.moment, option }))) setPicked(previous)
  }

  const pending = fiada.expectedIds.length - fiada.doneIds.length
  return (
    <div className="phase phase--fill">
      <FiadaWord word={fiada.word} kind={fiada.kind} small />
      {!!game.turnExpiresAt && <AnswerCountdownBar key={game.turnExpiresAt} expiresAt={game.turnExpiresAt} totalSec={VOTE_SEC} />}
      <ol className="fia-options">
        {(fiada.options ?? []).map(({ number, text }) => {
          const own = mine?.mine === number
          return (
            <li key={number}>
              <button
                type="button" className={`fia-def ${vote === number ? 'is-picked' : ''}`} aria-pressed={vote === number}
                disabled={!canVote || !mine || own} onClick={() => choose(number)}
              >
                <b className="fia-number">{vote === number ? <Check size={22} strokeWidth={4} aria-hidden /> : number}</b>
                <span>
                  {text}
                  {/* A mesma frase pra invenção repetida e pra quem acertou: não entrega nada. */}
                  {own && <small>{mine.text === text ? 'É a sua' : `Juntamos com a sua: “${mine.text}”`}</small>}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="phase-status" role="status">
        {fiada.doneIds.length} de {fiada.expectedIds.length} votaram
        <small>{!canVote ? 'Nesta palavra você só assiste.' : vote ? 'Dá pra trocar até fechar.' : 'Toque na que parece verdadeira.'}</small>
      </p>
      {isHost && pending > 0 && (
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'close', moment: fiada.moment })}>
            Fechar sem esperar os outros
          </button>
        </ActionBar>
      )}
    </div>
  )
}
