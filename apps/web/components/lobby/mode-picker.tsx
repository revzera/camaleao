'use client'

import { useState } from 'react'
import { HelpCircle } from 'lucide-react'
import { Sheet } from '@/components/ui/sheet'
import { ModeCard } from '@/components/table/mode-card'
import type { ModeMeta } from '@/lib/game/modes/meta'
import { tableStyle } from '@/lib/game/modes/look'
import { ModeDeck } from './mode-deck'
import { wantText, type Fans } from './mode-row'

interface ModePickerProps {
  open: boolean
  onClose: () => void
  selectedId: string
  /** Carta em que o baralho abre. */
  startId: string
  fans: Fans
  playerCount: number
  onSelect: (mode: ModeMeta) => void
  onHowTo: (mode: ModeMeta) => void
}

/** O baralho de jogos: passa de lado, toca na carta e o jogo troca. */
export function ModePicker({ open, onClose, ...deck }: ModePickerProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Escolha o jogo" maxHeight="94%">
      {open && <PickerDeck {...deck} />}
    </Sheet>
  )
}

function PickerDeck({ selectedId, startId, fans, playerCount, onSelect, onHowTo }: Omit<ModePickerProps, 'open' | 'onClose'>) {
  const [viewId, setViewId] = useState(startId)
  return (
    <ModeDeck viewId={viewId} onView={setViewId}>
      {(mode, on) => {
        const missing = mode.minPlayers - playerCount
        return (
          <div className="deck-choice" data-table="" style={tableStyle(mode.id)}>
            <button type="button" className="deck-pick" aria-pressed={mode.id === selectedId} onClick={() => onSelect(mode)}>
              <ModeCard mode={mode} playing={on} />
              {!!fans[mode.id]?.length && <span className="deck-fans">{wantText(fans[mode.id])}</span>}
              {missing > 0 && <span className="deck-missing">{missing === 1 ? 'Falta 1 pessoa' : `Faltam ${missing} pessoas`}</span>}
            </button>
            <button type="button" className="cml-btn cml-btn--ghost" aria-label={`Como jogar: ${mode.name}`} onClick={() => onHowTo(mode)}>
              <HelpCircle size={18} /> Como joga
            </button>
          </div>
        )
      }}
    </ModeDeck>
  )
}
