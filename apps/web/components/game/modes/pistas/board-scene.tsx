'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Flag } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import type { Person } from '@/components/table/table-ring'
import { reducedMotion } from '@/components/game/modes/amigo-da-onca/parts'
import { boardLayout } from './board-layout'

const WAIT_MS = 700
const HOP_MS = 230
const FACE = 52

/**
 * O tabuleiro. Só estado público e nenhum botão: serve igual numa TV.
 * Com `before`, cada boneco sai de lá e vai casa por casa até `scores`.
 */
export function PistasBoardScene({ goal, scores, before, people, meId, onHop, onArrive }: {
  goal: number
  scores: Record<string, number>
  before?: Record<string, number>
  people: Person[]
  meId?: string
  onHop?: () => void
  onArrive?: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(328)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => { if (el.clientWidth) setWidth(el.clientWidth) }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const house = (points: number | undefined) => Math.min(goal, points ?? 0)
  const longest = before ? Math.max(0, ...people.map((p) => house(scores[p.id]) - house(before[p.id]))) : 0
  const [hops, setHops] = useState(0)
  const callbacks = useRef({ onHop, onArrive })
  useEffect(() => { callbacks.current = { onHop, onArrive } }, [onHop, onArrive])
  useEffect(() => {
    if (hops >= longest) return
    const jump = reducedMotion()
    const t = setTimeout(() => {
      const next = jump ? longest : hops + 1
      setHops(next)
      if (!jump) callbacks.current.onHop?.()
      if (next === longest) callbacks.current.onArrive?.()
    }, jump ? 0 : hops === 0 ? WAIT_MS : HOP_MS)
    return () => clearTimeout(t)
  }, [hops, longest])

  const starters = people.filter((p) => house((before ?? scores)[p.id]) === 0).length
  const board = useMemo(() => boardLayout(goal, width, starters), [goal, width, starters])

  const groups = new Map<number, Person[]>()
  const moving = new Set<string>()
  for (const p of people) {
    const end = house(scores[p.id])
    const from = before ? house(before[p.id]) : end
    const at = Math.min(end, from + hops)
    if (hops > 0 && from + hops <= end) moving.add(p.id)
    groups.set(at, [...(groups.get(at) ?? []), p])
  }

  return (
    <div ref={box} className="pis-board" style={{ height: board.height }} role="img"
      aria-label={`Tabuleiro de ${goal} casas. ${people.map((p) => `${p.nick}: ${house(scores[p.id])}`).join(', ')}`}>
      {Array.from({ length: goal }, (_, i) => {
        const { x, y } = board.house(i + 1)
        const last = i + 1 === goal
        const taken = groups.has(i + 1)
        return (
          <span key={i} className={`pis-house ${last ? 'is-last' : ''}`} style={{ left: x - board.cell / 2 + 1.5, top: y - board.cellH / 2 + 1.5, width: board.cell - 3, height: board.cellH - 3 }}>
            {taken ? null : last ? <Flag size={16} strokeWidth={3} /> : i + 1}
          </span>
        )
      })}
      <span className="pis-start" style={{ top: board.boardH + 6 }}>Largada</span>
      {[...groups].flatMap(([at, group]) => group.map((p, i) => {
        const { x, y, size } = board.token(at, i, group.length)
        return (
          <span key={p.id} className={`pis-token ${p.id === meId ? 'is-me' : ''}`} style={{ transform: `translate(${x - size / 2}px, ${y - size / 2}px)`, zIndex: p.id === meId ? 3 : 2 }}>
            {/* A chave muda a cada casa pra o pulinho recomeçar. */}
            <span key={moving.has(p.id) ? hops : 'parado'} className={moving.has(p.id) ? 'pis-hop' : undefined}>
              {/* Abaixo de 28 o Avatar vira letra; aqui o rosto encolhe e continua rosto. */}
              <span style={{ display: 'block', width: size, height: size }}>
                <span style={{ display: 'block', width: FACE, transform: `scale(${size / FACE})`, transformOrigin: '0 0' }}><Avatar nick={p.nick} color={p.color} size={FACE} shadow={false} /></span>
              </span>
            </span>
          </span>
        )
      }))}
    </div>
  )
}
