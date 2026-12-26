'use client'

import { Avatar } from '@/components/ui/avatar'
import { ModeIcon } from '@/components/table/mode-icon'
import { DECK } from './mode-deck'

export interface Fan { id: string; nick: string; color: string }
/** Quem quer cada jogo. */
export type Fans = Record<string, Fan[]>

const MAX_HEADS = 2

/** "Bia", "Bia e Duda", "Bia, Duda e mais 3" */
export function fanNames(fans: Fan[]) {
  const names = fans.map((f) => f.nick)
  if (names.length <= 2) return names.join(' e ')
  return names.length === 3 ? `${names[0]}, ${names[1]} e ${names[2]}` : `${names[0]}, ${names[1]} e mais ${names.length - 2}`
}

export const wantText = (fans: Fan[]) => `${fanNames(fans)} ${fans.length === 1 ? 'quer' : 'querem'}`

/** Os jogos em ícones, com o rosto de quem pediu cada um. */
export function ModeRow({ chosenId, viewId, fans, onPick }: {
  chosenId: string
  viewId: string
  fans: Fans
  onPick: (id: string) => void
}) {
  return (
    <nav className="mode-row" aria-label="Todos os jogos">
      {DECK.map((mode) => {
        const who = fans[mode.id] ?? []
        const heads = who.length > MAX_HEADS ? who.slice(0, 1) : who
        return (
          <button
            key={mode.id}
            type="button"
            aria-label={[mode.name, mode.id === chosenId && 'jogo escolhido', who.length > 0 && wantText(who)].filter(Boolean).join(', ')}
            aria-current={mode.id === viewId}
            data-chosen={mode.id === chosenId || undefined}
            onClick={() => onPick(mode.id)}
          >
            <ModeIcon modeId={mode.id} />
            {who.length > 0 && (
              <span className="mode-row-fans">
                {heads.map((f) => <Avatar key={f.id} nick={f.nick} color={f.color} size={28} shadow={false} disc />)}
                {who.length > heads.length && <b>+{who.length - heads.length}</b>}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
