'use client'

import type { ReactNode } from 'react'
import { Vote } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import type { Player, Clue } from '@/components/game/game-types'
import { LookAtTv } from '@/components/game/tv-watch'
import { ClueList } from '@/components/game/shared/clue-turn-ui'

export function PhaseDiscussion({ clues, players, questions, uniquePlayerCount, isHost, loading, onNext, card, onTv = false }: {
  clues: Clue[]
  players: Player[]
  questions?: string[] | null
  uniquePlayerCount?: number
  isHost: boolean
  loading: boolean
  onNext: () => void
  /** Carta secreta de quem está nesta tela. */
  card?: ReactNode
  /** As dicas estão todas na TV. */
  onTv?: boolean
}) {
  return (
    <div className="phase">
      <span className="sr-only">Fase · Discussão</span>
      <div>
        <h2 className="phase-title">Falem alto!</h2>
        <p className="phase-lead">Quem respondeu estranho? Tentem farejar o impostor.</p>
      </div>
      {card}
      {onTv ? <LookAtTv>As dicas de todo mundo estão lá.</LookAtTv> : <ClueList clues={clues} players={players} questions={questions} uniquePlayerCount={uniquePlayerCount} />}
      <ActionBar>
        {isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onNext} disabled={loading}>
            Abrir votação <Vote size={20} />
          </button>
        ) : (
          <p className="cml-bar-note">O host abre a votação</p>
        )}
      </ActionBar>
    </div>
  )
}
