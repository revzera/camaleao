'use client'

import { useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { GripVertical } from 'lucide-react'
import { RANK_SIZE } from '@/lib/game/modes/ranking-maluco-rules'

const buzz = () => { try { navigator.vibrate?.(12) } catch { /* sem suporte */ } }

/** Tocar numa carta põe na próxima posição; tocar de novo devolve. A alça
 *  arrasta pra qualquer lugar, e um toque nela anda uma posição (é o que o
 *  teclado e o leitor de tela usam). Quem já está na ordem fica em cima, então
 *  a tela nunca cresce. */
export function OrderBoard({ items, order, onChange, top, bottom }: {
  items: string[]
  order: number[]
  /** Só troca de lugar ou põe e tira: nunca é chamado sem mudança. */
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
    // O primeiro não tem pra onde subir: desce.
    if (at === 0 && row !== 0) return
    move(at, at === 0 ? 1 : at - 1)
  }

  // Enquanto o dedo arrasta, as cartas só deslizam; a ordem muda quando ele solta.
  const [drag, setDrag] = useState<{ from: number; to: number; dy: number; step: number } | null>(null)
  const grab = useRef<{ from: number; y: number; middles: number[]; step: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const move = (from: number, to: number) => {
    if (from === to) return
    const next = [...order]
    next.splice(to, 0, ...next.splice(from, 1))
    buzz()
    onChange(next)
  }
  const start = (e: PointerEvent<HTMLButtonElement>, from: number) => {
    dragged.current = false
    if (!e.isPrimary || e.button !== 0) return
    const rows = [...e.currentTarget.closest('ol')!.children].map((row) => row.getBoundingClientRect())
    e.currentTarget.setPointerCapture?.(e.pointerId)
    grab.current = { from, y: e.clientY, middles: rows.map((r) => r.top + r.height / 2), step: rows[from].height + (rows[1].top - rows[0].bottom), moved: false }
  }
  const slide = (e: PointerEvent) => {
    const g = grab.current
    if (!g) return
    const dy = e.clientY - g.y
    if (!g.moved && Math.abs(dy) < 6) return
    g.moved = true
    const middle = g.middles[g.from] + dy
    const to = g.middles.filter((m, i) => (i < g.from ? m < middle : i > g.from && m <= middle)).length
    setDrag({ from: g.from, to, dy, step: g.step })
  }
  const drop = (cancelled: boolean) => {
    const moved = grab.current?.moved
    grab.current = null
    setDrag(null)
    if (!moved) return
    dragged.current = true
    if (!cancelled && drag) move(drag.from, drag.to)
  }
  const shift = (at: number) => {
    if (!drag) return undefined
    if (at === drag.from) return { transform: `translateY(${drag.dy}px) scale(1.03)`, transition: 'none' }
    const by = at > drag.from && at <= drag.to ? -drag.step : at < drag.from && at >= drag.to ? drag.step : 0
    return { transform: `translateY(${by}px)` }
  }
  return (
    <div className="rank-board">
      <p className="rank-edge"><b>1º</b> {top}</p>
      {order.length > 0 && (
        <ol className="rank-list" aria-label="Sua ordem">
          {order.map((item, at) => (
            <li key={item} className={`rank-row is-placed ${drag?.from === at ? 'is-dragged' : ''}`} style={shift(at)}>
              <button type="button" className="rank-pick" onClick={(e) => { if (!isRepeat(e)) onChange(order.filter((i) => i !== item)) }} aria-label={`${at + 1}º: ${items[item]}. Tirar da ordem`}>
                <b>{at + 1}º</b><span>{items[item]}</span>
              </button>
              {order.length > 1 && (
                <button
                  type="button" className="rank-up" aria-label={`${at === 0 ? 'Descer' : 'Subir'} ${items[item]}`}
                  onPointerDown={(e) => start(e, at)} onPointerMove={slide} onPointerUp={() => drop(false)} onPointerCancel={() => drop(true)}
                  onClick={(e) => { if (dragged.current) dragged.current = false; else up(at, e.timeStamp) }}
                >
                  <GripVertical size={24} strokeWidth={2.6} aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ol>
      )}
      {rest.length > 0 && (
        <ul className="rank-list" aria-label="Falta pôr na ordem">
          {rest.map((item) => (
            <li key={item} className="rank-row">
              <button type="button" className="rank-pick" onClick={(e) => { if (!isRepeat(e)) { buzz(); onChange([...order, item]) } }}><span>{items[item]}</span></button>
            </li>
          ))}
        </ul>
      )}
      <p className="rank-edge"><b>{RANK_SIZE}º</b> {bottom}</p>
    </div>
  )
}
