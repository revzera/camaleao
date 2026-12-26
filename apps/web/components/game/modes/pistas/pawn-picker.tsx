'use client'

import { useState, type CSSProperties } from 'react'
import { Sheet } from '@/components/ui/sheet'
import type { Player } from '@/components/game/game-types'
import { PAWNS, PAWN_IDS, pawnUrl, type PawnId } from '@/lib/game/content/pistas-pawns'
import type { PistasState } from '@/lib/game/modes/pistas'
import type { SendMove } from './phase-table'

/** O boneco de tabuleiro sobre a base na cor de quem joga. */
export function Pawn({ id, color, className = '' }: { id: PawnId; color: string; className?: string }) {
  return (
    <span className={`pawn ${className}`} style={{ '--pawn': color } as CSSProperties}>
      <svg viewBox="0 0 200 224" aria-hidden="true">
        <path d="M16 186v13a84 21 0 0 0 168 0v-13z" fill={color} stroke="#fff" strokeWidth="7" />
        <path d="M16 186v13a84 21 0 0 0 168 0v-13z" fill="#0004" />
        <ellipse cx="100" cy="186" rx="84" ry="21" fill={color} />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG pequeno e estático */}
      <img src={pawnUrl(id)} alt="" draggable={false} />
    </span>
  )
}

/** O próprio boneco: tocar abre a coleção. Cada boneco é de uma pessoa só. */
export function PawnButton({ pistas, players, meId, loading, onMove }: {
  pistas: PistasState
  players: Player[]
  meId: string
  loading: boolean
  onMove: SendMove
}) {
  const [open, setOpen] = useState(false)
  const mine = pistas.pawns[meId]
  const color = players.find((p) => p.id === meId)?.color ?? '#F4B53F'
  if (!mine || !pistas.activePlayerIds.includes(meId)) return null
  const owner = (id: PawnId) => players.find((p) => p.id !== meId && pistas.activePlayerIds.includes(p.id) && pistas.pawns[p.id] === id)
  return (
    <>
      <button type="button" className="cml-btn pawn-btn" onClick={() => setOpen(true)} aria-label={`Seu boneco: ${PAWNS[mine]}. Trocar`}>
        <Pawn id={mine} color={color} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Escolha seu boneco">
        <div className="pawn-grid">
          {open && PAWN_IDS.map((id) => {
            const taken = owner(id)
            return (
              <button
                key={id} type="button" aria-pressed={id === mine} aria-label={taken ? `${PAWNS[id]}, de ${taken.nick}` : PAWNS[id]} disabled={!!taken || loading}
                onClick={async () => { if (id === mine || await onMove({ move: 'pawn', pawn: id })) setOpen(false) }}
              >
                <Pawn id={id} color={taken?.color ?? color} />
                <b>{PAWNS[id]}</b>
                {taken && <small>{taken.nick}</small>}
              </button>
            )
          })}
        </div>
      </Sheet>
    </>
  )
}
