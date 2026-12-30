'use client'

import { useRef, type MouseEvent } from 'react'
import { ChevronUp } from 'lucide-react'
import { RANK_SIZE } from '@/lib/game/modes/ranking-maluco-rules'

/** Tocar numa coisa põe na próxima posição; tocar de novo devolve. Quem já está
 *  na ordem fica em cima, então a tela nunca cresce. */
export function OrderBoard({ items, order, onChange, top, bottom}: {
  items: string[]
  order: number[]
  onChange: (order: number[]) => void
  top: string
  bottom: string
}) {
  const rest = items.map((_, i) => i).filter((i) => !order.includes(i))
  // As linhas andam debaixo do dedo. Sem isto, um toque duplo mexe em duas coisas.
  const lastTap = useRef({ time: -1e4, x: 0, y: 0 })
  const isRepeat = (e: MouseEvent) => {
    const { time, x, y } = lastTap.current
    lastTap.current = { time: e.timeStamp, x: e.clientX, y: e.clientY }
    return e.detail > 0 && e.timeStamp - time < 300 && Math.hypot(e.clientX - x, e.clientY - y) < 24
  }
  // Tocar de novo na mesma linha segue subindo a mesma coisa, em vez de desfazer.
  const lastUp = useRef({ time: -1e4, row: -1, item: -1 })
  const up = (row: number, now: number) => {
    const last = lastUp.current
    const item = last.row === row && now - last.time < 800 ? last.item : order[row]
    lastUp.current = { time: now, row, item }
    const at = order.indexOf(item)
    if (at < 1) return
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
              <button type="button" className="rank-pick" onClick={(e) => { if (!isRepeat(e)) onChange(order.filter((i) => i !== item)) }} aria-label={`${at + 1}º: ${items[item]}. Tirar da ordem`}>
                <b>{at + 1}º</b><span>{items[item]}</span>
              </button>
              {at > 0 && <button type="button" className="rank-up" onClick={(e) => up(at, e.timeStamp)} aria-label={`Subir ${items[item]}`}><ChevronUp size={24} strokeWidth={3} aria-hidden /></button>}
            </li>
          ))}
        </ol>
      )}
      {rest.length > 0 && (
        <ul className="rank-list" aria-label="Falta pôr na ordem">
          {rest.map((item) => (
            <li key={item} className="rank-row">
              <button type="button" className="rank-pick" onClick={(e) => { if (!isRepeat(e)) onChange([...order, item]) }}><span>{items[item]}</span></button>
            </li>
          ))}
        </ul>
      )}
      <p className="rank-edge"><b>{RANK_SIZE}º</b> {bottom}</p>
    </div>
  )
}
