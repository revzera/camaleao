'use client'

import { Check, Clock, HelpCircle, Users, type LucideIcon } from 'lucide-react'
import { Sheet } from '@/components/ui/sheet'
import { MODE_GROUPS, modesMeta, type ModeMeta } from '@/lib/game/modes/meta'

const peopleLabel = (m: ModeMeta) => `${m.minPlayers} a ${m.maxPlayers}`

export function ModeFacts({ mode }: { mode: ModeMeta }) {
  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 9px', fontSize: 13, fontWeight: 700 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Users size={14} /> {peopleLabel(mode)} pessoas</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Clock size={14} /> {mode.minutes} min</span>
    </span>
  )
}

/** Jogos agrupados pelo tipo de diversão, com o que decide a escolha: quantas
 *  pessoas, quanto tempo e uma frase do que rola. */
export function ModePicker({
  open, onClose, selectedId, playerCount, icons, onSelect, onHowTo,
}: {
  open: boolean
  onClose: () => void
  selectedId: string
  playerCount: number
  icons: Record<string, LucideIcon>
  onSelect: (mode: ModeMeta) => void
  onHowTo: (mode: ModeMeta) => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Escolha o jogo" maxHeight="92%">
      {open && MODE_GROUPS.map((group) => (
        <section key={group.id} style={{ marginBottom: 22 }}>
          <h3 className="cml-label">{group.name}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {modesMeta.filter((m) => m.group === group.id).map((mode) => {
              const Icon = icons[mode.id]
              const on = mode.id === selectedId
              const missing = mode.minPlayers - playerCount
              return (
                <div key={mode.id} className={`cml-mode ${on ? 'cml-mode--on on-accent' : ''}`}>
                  <button type="button" className="cml-mode-main" aria-pressed={on} onClick={() => onSelect(mode)}>
                    <span className={`cml-mode-icon cml-fill-${mode.color}`}>{Icon && <Icon size={24} />}</span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span className="cml-mode-name">{mode.name}{on && <Check size={17} strokeWidth={3} />}</span>
                      <span style={{ display: 'block', fontSize: 14.5, fontWeight: 600, lineHeight: 1.3, margin: '3px 0 6px' }}>{mode.hook}</span>
                      <ModeFacts mode={mode} />
                      {missing > 0 && (
                        <span style={{ display: 'block', fontSize: 13, fontWeight: 700, marginTop: 5 }}>
                          {missing === 1 ? 'Falta 1 pessoa' : `Faltam ${missing} pessoas`}
                        </span>
                      )}
                    </span>
                  </button>
                  <button type="button" className="cml-mode-help" aria-label={`Como jogar: ${mode.name}`} onClick={() => onHowTo(mode)}>
                    <HelpCircle size={21} />
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </Sheet>
  )
}
