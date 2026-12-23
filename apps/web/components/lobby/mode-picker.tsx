'use client'

import { useEffect, useRef } from 'react'
import { Clock, HelpCircle, Users } from 'lucide-react'
import { Sheet } from '@/components/ui/sheet'
import { GameCard } from '@/components/table/game-card'
import { MODE_GROUPS, modesMeta, type ModeMeta } from '@/lib/game/modes/meta'
import { tableStyle } from '@/lib/game/modes/look'

export function ModeFacts({ mode }: { mode: ModeMeta }) {
  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 12px', fontSize: 15, fontWeight: 700 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Users size={16} /> {mode.minPlayers} a {mode.maxPlayers} pessoas</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Clock size={16} /> {mode.minutes} min</span>
    </span>
  )
}

// Os parecidos ficam lado a lado no baralho.
const DECK = MODE_GROUPS.flatMap((g) => modesMeta.filter((m) => m.group === g.id))

/** O baralho de jogos: passa de lado, toca na carta e o jogo troca. */
export function ModePicker({ open, onClose, selectedId, playerCount, onSelect, onHowTo }: {
  open: boolean
  onClose: () => void
  selectedId: string
  playerCount: number
  onSelect: (mode: ModeMeta) => void
  onHowTo: (mode: ModeMeta) => void
}) {
  const deck = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = deck.current
    const current = el?.querySelector<HTMLElement>('[data-current]')
    if (open && el && current) el.scrollLeft = current.offsetLeft - (el.clientWidth - current.clientWidth) / 2
  }, [open])

  return (
    <Sheet open={open} onClose={onClose} title="Escolha o jogo" maxHeight="94%">
      {open && (
        <div ref={deck} className="deck">
          {DECK.map((mode) => {
            const on = mode.id === selectedId
            const missing = mode.minPlayers - playerCount
            return (
              <div key={mode.id} className="deck-item" data-table="" data-current={on || undefined} style={tableStyle(mode.id)}>
                <button type="button" className="deck-pick" aria-pressed={on} onClick={() => onSelect(mode)}>
                  <GameCard art modeId={mode.id}>{mode.name}</GameCard>
                  <p>{mode.hook}</p>
                  <ModeFacts mode={mode} />
                  {missing > 0 && <span className="deck-missing">{missing === 1 ? 'Falta 1 pessoa' : `Faltam ${missing} pessoas`}</span>}
                </button>
                <button type="button" className="cml-btn cml-btn--ghost" aria-label={`Como jogar: ${mode.name}`} onClick={() => onHowTo(mode)}>
                  <HelpCircle size={18} /> Como joga
                </button>
              </div>
            )
          })}
        </div>
      )}
    </Sheet>
  )
}
