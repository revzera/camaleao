'use client'

import { useState, type ReactNode } from 'react'
import { HelpCircle } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { ModeCard } from '@/components/table/mode-card'
import { ModeIcon } from '@/components/table/mode-icon'
import { modesMeta, type ModeMeta } from '@/lib/game/modes/meta'
import { DECK, ModeDeck } from './mode-deck'

interface Person { id: string; nick: string; color: string; connected: boolean; isHost: boolean }

/** O lobby de quem não é host: a carta do jogo escolhido em destaque e os
 *  outros jogos pra espiar enquanto a partida não começa. */
export function GuestTable({ people, meId, chosen, viewId, onView, onFace, onHowTo, badge }: {
  people: Person[]
  meId: string
  /** O jogo que o host escolheu. */
  chosen: ModeMeta
  viewId: string
  onView: (id: string) => void
  onFace: () => void
  onHowTo: (mode: ModeMeta) => void
  badge: (id: string) => ReactNode
}) {
  const host = people.find((p) => p.isHost)
  const hostName = host?.nick ?? 'O host'
  const view = modesMeta.find((m) => m.id === viewId) ?? chosen
  const browsing = view.id !== chosen.id
  // Última escolha do host que a pessoa viu na tela. Se ela está olhando outro
  // jogo quando o host troca, avisa em vez de arrancar a carta da mão dela.
  const [seenId, setSeenId] = useState(chosen.id)
  if (!browsing && seenId !== chosen.id) setSeenId(chosen.id)

  return (
    <>
      <div className="guest-top">
        <ul className="guest-people" aria-label="Quem está na sala">
          {[...people].sort((a, b) => Number(b.id === meId) - Number(a.id === meId)).map((p) => {
            const face = (
              <>
                <Avatar nick={p.nick} color={p.color} size={42} shadow={false} />
                {badge(p.id)}
                <small>{p.id === meId ? 'Você' : p.nick}</small>
              </>
            )
            return (
              <li key={p.id} style={{ opacity: p.connected ? 1 : 0.4 }}>
                {p.id === meId ? <button type="button" aria-label="Trocar meu rosto" onClick={onFace}>{face}</button> : <span>{face}</span>}
              </li>
            )
          })}
        </ul>
        <div role="status">
          {browsing && seenId !== chosen.id && (
            <button type="button" className="guest-moved" onClick={() => onView(chosen.id)}>{hostName} trocou pra {chosen.name}</button>
          )}
        </div>
      </div>

      <ModeDeck viewId={view.id} onView={onView} className="deck--guest">
        {(mode, on) => (
          <div className="guest-card" aria-hidden={!on} onClick={on ? undefined : () => onView(mode.id)}>
            <ModeCard mode={mode} playing={on} />
            {mode.id === chosen.id && (
              <span className="guest-chosen">{host && <Avatar nick={host.nick} color={host.color} size={28} shadow={false} />}{hostName} escolheu</span>
            )}
          </div>
        )}
      </ModeDeck>

      <nav className="guest-modes" aria-label="Todos os jogos">
        {DECK.map((mode) => (
          <button
            key={mode.id}
            type="button"
            aria-label={mode.id === chosen.id ? `${mode.name}, jogo escolhido` : mode.name}
            aria-current={mode.id === view.id}
            data-chosen={mode.id === chosen.id || undefined}
            onClick={() => onView(mode.id)}
          >
            <ModeIcon modeId={mode.id} />
          </button>
        ))}
      </nav>

      <div className="guest-actions">
        <button type="button" className="cml-btn cml-btn--ghost" onClick={() => onHowTo(view)}><HelpCircle size={18} /> Como joga</button>
        {browsing && <button type="button" className="cml-btn cml-btn--accent" onClick={() => onView(chosen.id)}>Voltar pro escolhido</button>}
      </div>
    </>
  )
}
