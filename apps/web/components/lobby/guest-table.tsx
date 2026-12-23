'use client'

import { useState, type ReactNode } from 'react'
import { Check, HelpCircle, Undo2 } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { ModeCard } from '@/components/table/mode-card'
import { modesMeta, type ModeMeta } from '@/lib/game/modes/meta'
import { ModeDeck } from './mode-deck'
import { ModeRow, type Fans } from './mode-row'

interface Person { id: string; nick: string; color: string; connected: boolean; isHost: boolean }

/** O lobby de quem não é host: a carta do jogo escolhido em destaque e os
 *  outros jogos pra espiar enquanto a partida não começa. */
export function GuestTable({ people, meId, chosen, viewId, fans, onView, onWish, onFace, onHowTo, badge }: {
  people: Person[]
  meId: string
  /** O jogo que o host escolheu. */
  chosen: ModeMeta
  viewId: string
  fans: Fans
  onView: (id: string) => void
  /** Pede um jogo; null desiste. */
  onWish: (id: string | null) => void
  onFace: () => void
  onHowTo: (mode: ModeMeta) => void
  badge: (id: string) => ReactNode
}) {
  const host = people.find((p) => p.isHost)
  const hostName = host?.nick ?? 'O host'
  const view = modesMeta.find((m) => m.id === viewId) ?? chosen
  const browsing = view.id !== chosen.id
  const wanted = !!fans[view.id]?.some((f) => f.id === meId)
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
          <div className="guest-card" data-on={on || undefined} aria-hidden={!on} onClick={on ? undefined : () => onView(mode.id)}>
            <ModeCard mode={mode} playing={on} />
            {on && mode.id !== chosen.id && (
              <button type="button" className="guest-chosen guest-back" onClick={() => onView(chosen.id)}><Undo2 size={18} strokeWidth={2.6} /> Voltar pro escolhido</button>
            )}
            {mode.id === chosen.id && (
              <span className="guest-chosen">{host && <Avatar nick={host.nick} color={host.color} size={28} shadow={false} />}{hostName} escolheu</span>
            )}
          </div>
        )}
      </ModeDeck>

      <ModeRow chosenId={chosen.id} viewId={view.id} fans={fans} onPick={onView} />

      <div className="guest-actions">
        <button type="button" className="cml-btn cml-btn--ghost" onClick={() => onHowTo(view)}><HelpCircle size={18} /> Como joga</button>
        <button type="button" className={`cml-btn ${wanted ? 'cml-btn--accent' : 'cml-btn--ghost'}`} aria-pressed={wanted} onClick={() => onWish(wanted ? null : view.id)}>
          {wanted && <Check size={18} strokeWidth={3} />} Quero esse
        </button>
      </div>
    </>
  )
}
