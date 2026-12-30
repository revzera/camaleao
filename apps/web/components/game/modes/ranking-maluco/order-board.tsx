'use client'

import { ChevronUp } from 'lucide-react'
import { RANK_SIZE } from '@/lib/game/modes/ranking-maluco-rules'

/** Tocar numa coisa põe na próxima posição; tocar de novo devolve. Quem já está
 *  na ordem fica em cima, então a tela nunca cresce. */
export function OrderBoard({ items, order, onChange, top, bottom, locked = false }: {
  items: string[]
  order: number[]
  onChange: (order: number[]) => void
  top: string
  bottom: string
  locked?: boolean
}) {
  const rest = items.map((_, i) => i).filter((i) => !order.includes(i))
  const up = (at: number) => {
    const next = [...order];
    [next[at - 1], next[at]] = [next[at], next[at - 1]]
    onChange(next)
  }
  return (
    <div className="rank-board">
      <p className="rank-edge"><b>1º</b> {top}</p>
      {order.length > 0 && (
        <ol className="rank-list" aria-label="Sua ordem">
          {order.map((item, at) => (
            <li key={item} className="rank-row is-placed">
              <button type="button" className="rank-pick" disabled={locked} onClick={() => onChange(order.filter((i) => i !== item))} aria-label={`${at + 1}º: ${items[item]}. Tirar da ordem`}>
                <b>{at + 1}º</b><span>{items[item]}</span>
              </button>
              {at > 0 && !locked && <button type="button" className="rank-up" onClick={() => up(at)} aria-label={`Subir ${items[item]}`}><ChevronUp size={24} strokeWidth={3} aria-hidden /></button>}
            </li>
          ))}
        </ol>
      )}
      {rest.length > 0 && (
        <>
          <p className="rank-next">Toque no {order.length + 1}º lugar</p>
          <ul className="rank-list" aria-label="Falta pôr na ordem">
            {rest.map((item) => (
              <li key={item} className="rank-row">
                <button type="button" className="rank-pick" disabled={locked} onClick={() => onChange([...order, item])}><span>{items[item]}</span></button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="rank-edge"><b>{RANK_SIZE}º</b> {bottom}</p>
    </div>
  )
}
