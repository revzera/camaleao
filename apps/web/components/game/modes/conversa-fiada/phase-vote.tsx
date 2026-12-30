'use client'

import { useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { closeLabel, HostConfirm } from '@/components/ui/host-confirm'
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
      <p className="phase-status" role="status">
        {fiada.doneIds.length} de {fiada.expectedIds.length} votaram
        <small>{!canVote ? 'Nesta palavra você só assiste.' : vote ? 'Dá pra trocar até fechar.' : 'Jogue a carta que parece verdadeira.'}</small>
      </p>
      <ol className="fia-hand">
        {(fiada.options ?? []).map(({ number, text }) => {
          const own = mine?.mine === number
          return (
            <li key={number}>
              <button
                type="button" className={`${vote === number ? 'is-picked' : ''} ${own ? 'is-own' : ''}`} aria-pressed={vote === number}
                disabled={!canVote || !mine || own} onClick={() => choose(number)}
              >
                <b>{number}</b>
                <span>
                  {text}
                  {/* A mesma frase pra invenção repetida e pra quem acertou: não entrega nada. */}
                  {own && <small>{mine.text === text ? 'É a sua, não vale votar' : `Juntamos com a sua: “${mine.text}”`}</small>}
                </span>
                {own && <Lock size={22} strokeWidth={3} aria-hidden />}
                {vote === number && <em><Check size={18} strokeWidth={4} aria-hidden /> Seu voto</em>}
              </button>
            </li>
          )
        })}
      </ol>
      {isHost && (vote !== null || !canVote) && pending > 0 && (
        <ActionBar>
          <HostConfirm key={fiada.moment} label={closeLabel(pending)} confirm="Fechar" loading={loading} onConfirm={() => onMove({ move: 'close', moment: fiada.moment })} />
        </ActionBar>
      )}
    </div>
  )
}
