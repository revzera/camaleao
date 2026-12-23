'use client'

import { useState } from 'react'
import { Clock, HelpCircle, Users } from 'lucide-react'
import { Sheet } from '@/components/ui/sheet'
import { ModeCard } from '@/components/table/mode-card'
import type { ModeMeta } from '@/lib/game/modes/meta'
import { tableStyle } from '@/lib/game/modes/look'
import { ModeDeck } from './mode-deck'

export function ModeFacts({ mode }: { mode: ModeMeta }) {
  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 12px', fontSize: 15, fontWeight: 700 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Users size={16} /> {mode.minPlayers} a {mode.maxPlayers} pessoas</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Clock size={16} /> {mode.minutes} min</span>
    </span>
  )
}

interface ModePickerProps {
  open: boolean
  onClose: () => void
  selectedId: string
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

function PickerDeck({ selectedId, playerCount, onSelect, onHowTo }: Omit<ModePickerProps, 'open' | 'onClose'>) {
  const [viewId, setViewId] = useState(selectedId)
  return (
    <ModeDeck viewId={viewId} onView={setViewId}>
      {(mode, on) => {
        const missing = mode.minPlayers - playerCount
        return (
          <div className="deck-choice" data-table="" style={tableStyle(mode.id)}>
            <button type="button" className="deck-pick" aria-pressed={mode.id === selectedId} onClick={() => onSelect(mode)}>
              <ModeCard mode={mode} playing={on} />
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
