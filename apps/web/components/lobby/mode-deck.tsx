'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { MODE_GROUPS, modesMeta, type ModeMeta } from '@/lib/game/modes/meta'

/** Os parecidos ficam lado a lado no baralho. */
export const DECK = MODE_GROUPS.flatMap((g) => modesMeta.filter((m) => m.group === g.id))

/** Fila de cartas que passa de lado. Quem manda é `viewId`: se ele muda, a fila
 *  vai até a carta; se a pessoa arrasta, `onView` avisa em qual ela parou. */
export function ModeDeck({ viewId, onView, className = '', children }: {
  viewId: string
  onView: (id: string) => void
  className?: string
  children: (mode: ModeMeta, on: boolean) => ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  // Carta pra onde a fila está indo sozinha: as do caminho não contam.
  const going = useRef<string | null>(null)
  const shown = useRef<string | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el || shown.current === viewId) return
    const first = shown.current === null
    shown.current = viewId
    going.current = viewId
    const calm = first || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollTo?.({ left: leftOf(el, viewId), behavior: calm ? 'auto' : 'smooth' })
  }, [viewId])

  function handleScroll() {
    const el = box.current
    if (!el) return
    const near = DECK.reduce((a, b) => (Math.abs(leftOf(el, b.id) - el.scrollLeft) < Math.abs(leftOf(el, a.id) - el.scrollLeft) ? b : a)).id
    if (going.current) {
      if (near !== going.current) return
      going.current = null
    }
    if (near === viewId) return
    shown.current = near
    onView(near)
  }

  const letGo = () => { going.current = null }

  return (
    <div ref={box} className={`deck ${className}`} onScroll={handleScroll} onPointerDown={letGo} onWheel={letGo}>
      {DECK.map((mode) => (
        <div key={mode.id} className="deck-item" data-mode={mode.id}>{children(mode, mode.id === viewId)}</div>
      ))}
    </div>
  )
}

function leftOf(el: HTMLElement, id: string) {
  const item = el.querySelector<HTMLElement>(`[data-mode="${id}"]`)
  return item ? item.offsetLeft - (el.clientWidth - item.clientWidth) / 2 : 0
}
