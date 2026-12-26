'use client'

import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { textOn } from '@/components/ui/text-on'
import { meFirst, middleCardWidth, seatInDirection, seatsAround, seatUnder } from './seats'

export interface Person { id: string; nick: string; color: string; connected?: boolean }

interface TableRingProps<P extends Person> {
  people: P[]
  meId?: string
  /** O que fica no meio da mesa. */
  children?: ReactNode
  /** Altura da mesa; sem isso ela ocupa o espaço que sobrar na tela. */
  height?: string
  /** Quem pode ser tocado. Sem `onSeat`, ninguém. */
  canPick?: (person: P) => boolean
  onSeat?: (person: P) => void
  seatLabel?: (person: P) => string | undefined
  /** Selo em cima da cabeça (coroa, votos, vidas...). */
  badge?: (person: P) => ReactNode
  /** Destaca o nome: é a vez da pessoa, ou ela foi a escolhida. */
  lit?: (person: P) => boolean
  faded?: (person: P) => boolean
  /** Peças pequenas na cabeça de `at`; quando `at` muda, a peça voa. */
  pieces?: { id: string; at: string; node: ReactNode }[]
  /** Com `toss`, o que está no meio é uma carta que se dá pra alguém. */
  toss?: { givenTo: string | null; disabled?: boolean; /** Largura do que se arremessa, se não for a carta. */ width?: number; onAim?: () => void; onHit?: () => void; /** A carta não tem dono: um tapa ou um arremesso pra qualquer lado vale. */ onFling?: () => void }
}

const FLICK_SPEED = 350
/** Arrastou isto, já jogou. E em quanto tempo a carta volta, se o servidor recusar. */
const FLING_DISTANCE = 70
const FLING_BACK_MS = 900
const FALLBACK = { w: 360, h: 460 }

export function TableRing<P extends Person>({
  people, meId, children, height, canPick = () => true, onSeat, seatLabel, badge, lit, faded, pieces, toss,
}: TableRingProps<P>) {
  const box = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const heads = useRef<(HTMLElement | null)[]>([])
  const drag = useRef<{ x: number; y: number; from: { x: number; y: number }; trail: { x: number; y: number; t: number }[]; moved: boolean } | null>(null)
  const flown = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [area, setArea] = useState(FALLBACK)
  const [reading, setReading] = useState(false)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      if (el.clientWidth && el.clientHeight) setArea({ w: el.clientWidth, h: el.clientHeight })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const order = meFirst(people, meId)
  const { seats, size } = seatsAround(order.length, area.w, area.h)
  const middle = { x: area.w / 2, y: area.h / 2 - 8 }
  const givenIndex = toss?.givenTo ? order.findIndex((p) => p.id === toss.givenTo) : -1
  const given = !reading && givenIndex >= 0 ? seats[givenIndex] : null
  const pickable = (i: number) => !!onSeat && canPick(order[i])
  // A carta deitada em cima de quem recebeu.
  const cardWidth = middleCardWidth(seats, size, area.w, area.h)
  const givenScale = Math.min(0.6, (size * 0.58) / (toss?.width ?? cardWidth))
  const home = given
    ? { x: given.x, y: given.y - size * 0.34, scale: givenScale, turn: givenIndex % 2 ? 9 : -8 }
    : { x: middle.x, y: middle.y, scale: reading ? 1.18 : 1, turn: 0 }
  const at = (x: number, y: number, scale: number, turn: number) =>
    `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${turn}deg) scale(${scale})`

  function flinch(aim: number, x = 0, y = 0) {
    heads.current.forEach((el, i) => {
      if (!el || !seats[i]) return
      const dx = seats[i].x - x
      const dy = seats[i].y - y
      const far = Math.hypot(dx, dy) || 1
      const near = drag.current && i !== aim ? Math.max(0, 1 - far / (area.w * 0.62)) : 0
      el.style.setProperty('--dx', `${(dx / far) * near * size * 0.2}px`)
      el.style.setProperty('--dy', `${(dy / far) * near * size * 0.2}px`)
      el.classList.toggle('is-aim', i === aim)
    })
  }

  function give(i: number) {
    flinch(-1)
    setReading(false)
    toss?.onHit?.()
    const el = heads.current[i]
    el?.classList.remove('is-hit')
    void el?.offsetWidth
    el?.classList.add('is-hit')
    onSeat?.(order[i])
  }

  function fling(dx: number, dy: number) {
    const el = card.current
    if (!el || !toss?.onFling || toss.disabled) return
    const far = Math.hypot(dx, dy) || 1
    el.style.transform = at(home.x + (dx / far) * area.w * 1.3, home.y + (dy / far) * area.w * 1.3, 0.8, dx < 0 ? -50 : 50)
    el.style.opacity = '0'
    clearTimeout(flown.current)
    flown.current = setTimeout(() => {
      el.style.transform = at(home.x, home.y, home.scale, home.turn)
      el.style.opacity = ''
    }, FLING_BACK_MS)
    toss.onFling()
  }

  const point = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }
  }
  function onDown(e: PointerEvent<HTMLDivElement>) {
    if (!toss || !box.current) return
    const p = point(e)
    drag.current = { x: home.x - p.x, y: home.y - p.y, from: { x: home.x, y: home.y }, trail: [p], moved: false }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ponteiro já solto */ }
  }
  const allowed = seats.map((s, i) => (pickable(i) ? s : { x: -1e4, y: -1e4 }))
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || !card.current || toss?.disabled) return
    const p = point(e)
    const x = p.x + d.x
    const y = p.y + d.y
    if (!d.moved && Math.hypot(p.x - d.trail[0].x, p.y - d.trail[0].y) < 8) return
    d.moved = true
    d.trail = [...d.trail.filter((q) => p.t - q.t < 100), p]
    const far = Math.min(1, Math.hypot(x - middle.x, y - middle.y) / (area.h * 0.36))
    const lean = Math.max(-20, Math.min(20, (p.x - d.trail[0].x) * 0.35))
    card.current.style.transition = 'none'
    card.current.style.transform = at(x, y, 1 - far * 0.55, lean)
    const aim = seatUnder(allowed, d.from, { x, y }, size)
    if (aim >= 0 && !heads.current[aim]?.classList.contains('is-aim')) toss?.onAim?.()
    flinch(aim, x, y)
  }
  function onUp(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    drag.current = null
    if (!d || !card.current) return
    card.current.style.transition = ''
    card.current.style.transform = at(home.x, home.y, home.scale, home.turn)
    flinch(-1)
    if (e.type === 'pointercancel') return
    if (!d.moved) {
      if (toss?.onFling) fling(0, -1)
      else setReading((r) => !r)
      return
    }
    const p = point(e)
    if (toss?.onFling) {
      const [dx, dy] = [p.x + d.x - d.from.x, p.y + d.y - d.from.y]
      const first = d.trail[0]
      const speed = Math.hypot(p.x - first.x, p.y - first.y) / (Math.max(16, p.t - first.t) / 1000)
      if (Math.hypot(dx, dy) > FLING_DISTANCE || speed > FLICK_SPEED) fling(dx, dy)
      return
    }
    let target = seatUnder(allowed, d.from, { x: p.x + d.x, y: p.y + d.y }, size)
    if (target < 0) {
      const first = d.trail[0]
      const dt = Math.max(16, p.t - first.t) / 1000
      const [vx, vy] = [(p.x - first.x) / dt, (p.y - first.y) / dt]
      if (Math.hypot(vx, vy) > FLICK_SPEED) target = seatInDirection(allowed.map((s, i) => (i === givenIndex ? { x: -1e4, y: -1e4 } : s)), d.from, vx, vy)
    }
    if (target >= 0 && pickable(target)) give(target)
  }

  return (
    <div ref={box} className={`mesa ${height ? '' : 'mesa--fill'}`} style={{ height, '--head': `${size}px`, '--middle': `${cardWidth}px` } as CSSProperties}>
      {order.map((p, i) => {
        const can = pickable(i)
        const seat = seats[i]
        const flip = seat.x > area.w * 0.55
        const Tag = onSeat ? 'button' : 'div'
        return (
          <Tag
            key={p.id}
            ref={(el: HTMLElement | null) => { heads.current[i] = el }}
            {...(onSeat ? { type: 'button' as const, disabled: !can || toss?.disabled, onClick: () => (toss ? give(i) : onSeat(p)), 'aria-label': seatLabel?.(p), 'aria-pressed': toss ? toss.givenTo === p.id : undefined } : {})}
            className={`seat ${lit?.(p) ? 'is-lit' : ''} ${faded?.(p) ? 'is-faded' : ''} ${flip ? 'seat--flip' : ''}`}
            style={{ left: seat.x, top: seat.y }}
          >
            <span className="seat-face"><Avatar nick={p.nick} color={p.color} size={Math.round(size)} connected={p.connected === false ? false : undefined} /></span>
            <span className="seat-name" style={{ background: p.color, color: textOn(p.color) }}>{p.id === meId ? 'Você' : p.nick}</span>
            {badge?.(p)}
          </Tag>
        )
      })}
      {pieces?.map((piece, i) => {
        const seat = seats[order.findIndex((p) => p.id === piece.at)]
        if (!seat) return null
        const below = pieces.slice(0, i).filter((q) => q.at === piece.at).length
        return (
          <span
            key={piece.id}
            className="mesa-piece"
            style={{ width: size * 0.4, transform: at(seat.x + ((below % 5) - 2) * size * 0.1, seat.y - size * 0.3 - (below % 5) * 2, 1, ((below * 37) % 40) - 20) }}
          >
            {piece.node}
          </span>
        )
      })}
      {children && (
        <div
          ref={card}
          className={`mesa-middle ${toss ? 'mesa-middle--toss' : ''} ${given ? 'is-given' : ''}`}
          style={{ transform: at(home.x, home.y, home.scale, home.turn) }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        >
          {children}
        </div>
      )}
    </div>
  )
}
