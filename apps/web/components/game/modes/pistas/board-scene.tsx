'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import type { Person } from '@/components/table/table-ring'
import { reducedMotion } from '@/components/game/modes/amigo-da-onca/parts'
import type { PawnId } from '@/lib/game/content/pistas-pawns'
import { textOn } from '@/components/ui/text-on'
import { Pawn } from './pawn-picker'
import { DOUBLE_MS, HOP_MS, REST_MS, WAIT_MS, moversOf, strikeAt } from './board-walk'
import { Coin, Sparks, Strike } from './shapes'
import './board-double.css'
import { useBoardImage } from './board-image'
import { BOARD_H, BOARD_W, LIGHTS, UNIT, boardArt, clampCamera, closeCamera, tokenSpot, wideCamera, type Camera, type Spot } from './board-layout'

/** Com mais gente que isto, os bonecos perdem o contorno pra não pesar no celular. */
const CROWD = 10
const FOOT = 62

const put = ({ x, y }: Spot, size: number): CSSProperties => ({ left: x, top: y, width: size, height: size })

/**
 * O Casarão. Só estado público, então serve igual numa TV.
 * Com `before`, cada boneco sai de lá e vai casa por casa até `scores`, um de cada vez.
 * `explore` liga os botões de quem está com o celular na mão: achar alguém e arrastar.
 */
export function PistasBoardScene({ goal, scores, before, doubled, people, pawns = {}, meId, explore = false, note, onHop, onDouble, onReach, onArrive }: {
  goal: number
  scores: Record<string, number>
  before?: Record<string, number>
  /** Quem anda em dobro e quantas casas: o raio cai na metade do caminho. */
  doubled?: { id: string; points: number } | null
  people: Person[]
  /** Boneco de cada um. Sem ele, o rosto da pessoa faz de peão. */
  pawns?: Record<string, PawnId>
  meId?: string
  explore?: boolean
  onHop?: () => void
  onDouble?: () => void
  /** Na TV: o recado do canto. O nome do cômodo entra embaixo dele, longe de quem anda. */
  note?: ReactNode
  /** Esta pessoa chegou na casa dela. */
  onReach?: (id: string) => void
  onArrive?: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 360, height: 420 })
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => { if (el.clientWidth && el.clientHeight) setSize({ width: el.clientWidth, height: el.clientHeight }) }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { image, houses, rooms } = useMemo(() => boardArt(goal), [goal])
  const drawing = useBoardImage(image)
  const house = (points: number | undefined) => Math.min(goal, Math.max(0, points ?? 0))
  const movers = before ? moversOf(goal, scores, before, people.map((p) => p.id)) : []
  const total = movers.reduce((sum, m) => sum + m.to - m.from, 0)

  const [hops, setHops] = useState(0)
  const [rested, setRested] = useState(false)
  /** De quem é a vez de andar e quantos pulos já deu. */
  const progress = (count: number) => {
    let left = count
    for (const m of movers) {
      if (left < m.to - m.from) return { mover: m, done: left }
      left -= m.to - m.from
    }
    const last = movers.at(-1)
    return last ? { mover: last, done: last.to - last.from } : null
  }
  const now = progress(hops)
  const startsNext = now?.done === 0
  const strike = now && doubled?.id === now.mover.id ? strikeAt(now.mover, doubled.points) : null
  const striking = strike !== null && now?.done === strike && hops < total

  const callbacks = useRef({ onHop, onDouble, onReach, onArrive })
  useEffect(() => { callbacks.current = { onHop, onDouble, onReach, onArrive } }, [onHop, onDouble, onReach, onArrive])
  const reaching = now && now.done === now.mover.to - now.mover.from - 1 ? now.mover.id : null
  const everyone = movers.map((m) => m.id).join()
  useEffect(() => {
    if (hops >= total) return
    const jump = reducedMotion()
    const t = setTimeout(() => {
      const next = jump ? total : hops + 1
      setHops(next)
      if (jump) setRested(true)
      else callbacks.current.onHop?.()
      if (jump) everyone.split(',').forEach((id) => callbacks.current.onReach?.(id))
      else if (reaching) callbacks.current.onReach?.(reaching)
      if (next === total) callbacks.current.onArrive?.()
    }, jump ? 0 : (startsNext ? WAIT_MS : HOP_MS) + (striking ? DOUBLE_MS : 0))
    return () => clearTimeout(t)
  }, [hops, total, startsNext, striking, reaching, everyone])
  useEffect(() => { if (striking && !reducedMotion()) callbacks.current.onDouble?.() }, [striking])
  const arrived = total > 0 && hops >= total
  useEffect(() => {
    if (!arrived) return
    const t = setTimeout(() => setRested(true), REST_MS)
    return () => clearTimeout(t)
  }, [arrived])
  const walking = total > 0 && !rested

  // Quem já andou está no fim, quem ainda não foi espera onde estava.
  const at = new Map<string, number>()
  let left = hops
  for (const p of people) at.set(p.id, house(scores[p.id]))
  for (const m of movers) {
    const did = Math.min(left, m.to - m.from)
    at.set(m.id, m.from + did)
    left -= did
  }
  const groups = new Map<number, string[]>()
  for (const p of people) groups.set(at.get(p.id)!, [...(groups.get(at.get(p.id)!) ?? []), p.id])
  const place = (id: string) => {
    const group = groups.get(at.get(id)!)!
    return tokenSpot(houses, at.get(id)!, group.indexOf(id), group.length, pawns[id] && group.length <= 6 ? 1 : undefined)
  }

  const [picked, setPicked] = useState<string | null>(null)
  const [dragged, setDragged] = useState<Camera | null>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const focus = walking && now ? now.mover.id : picked && at.has(picked) ? picked : null
  const { width, height } = size
  const camera = !walking && dragged
    ? clampCamera(width, height, dragged)
    : focus ? closeCamera(width, height, place(focus)) : wideCamera(width, height, explore ? FOOT : 0)
  const canDrag = explore && !walking && focus !== null

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!canDrag || (e.target as Element).closest('button')) return
    drag.current = { x: e.clientX - camera.x, y: e.clientY - camera.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) setDragged({ zoom: camera.zoom, x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })
  }
  const release = () => { drag.current = null }
  const look = (id: string | null) => { setDragged(null); setPicked(id) }

  const best = Math.max(...people.map((p) => house(scores[p.id])))
  const ranking = [...people].sort((a, b) => at.get(b.id)! - at.get(a.id)!)
  const chips = ranking.slice(0, 4)
  const me = people.find((p) => p.id === meId)
  if (me && !chips.includes(me)) chips[chips.length - 1] = me
  const roomAt = focus ? rooms[at.get(focus)!] : null
  const outside = focus !== null && at.get(focus) === 0
  const room = roomAt && <span className="pis-room" key={outside ? 'fora' : roomAt}>{outside ? 'Jardim' : roomAt}</span>
  const target = walking && now && !arrived ? houses[now.mover.to] : null

  return (
    <div
      ref={box} className={`pis-board ${canDrag ? 'can-drag' : ''} ${people.length > CROWD ? 'is-crowd' : ''}`}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={release} onPointerCancel={release}
    >
      <div
        className={`pis-world ${dragged && !walking ? 'is-dragged' : ''}`} role="img"
        aria-label={`Tabuleiro de ${goal} casas. ${people.map((p) => `${p.nick}: ${house(scores[p.id])}`).join(', ')}`}
        style={{ width: BOARD_W, height: BOARD_H, transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})` }}
      >
        {[0, 1, 2].map((i) => <i key={i} className="pis-smoke" style={{ ...put(LIGHTS.chimney, UNIT * 0.5), animationDelay: `${i * -1.8}s` }} />)}
        {/* eslint-disable-next-line @next/next/no-img-element -- desenho pronto, no tamanho certo */}
        {drawing && <img src={drawing} alt="" draggable={false} />}
        {LIGHTS.lamps.map((l, i) => <i key={i} className="pis-lamp" style={{ ...put(l, UNIT * 2.2), animationDelay: `${i * -0.6}s` }} />)}
        <i className="pis-lamp pis-fire" style={put(LIGHTS.fire, UNIT * 1.8)} />
        {target && <i className="pis-target" style={{ left: target.x, top: target.y, width: UNIT * 0.95, height: UNIT * 0.36 }} />}
        {people.map((p) => {
          const { x, y, scale } = place(p.id)
          const moves = walking && !arrived && now?.mover.id === p.id
          const spot = at.get(p.id)!
          const pawn = pawns[p.id]
          return (
            <span key={p.id} className={`pis-token ${moves ? 'is-moving' : ''}`} style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, zIndex: moves ? 9999 : Math.round(y) }}>
              <span className="pis-token-shadow" />
              {walking && now?.mover.id === p.id && strike !== null && now.done >= strike && <Sparks round className="pis-charged" />}
              {/* Dois nomes pra mesma animação: trocar de um pro outro recomeça o pulo. */}
              <span className={`pis-pawn ${moves && now.done > 0 ? (now.done % 2 ? 'pis-hop-a' : 'pis-hop-b') : ''}`}>
                {pawn ? <Pawn id={pawn} color={p.color} /> : <><svg viewBox="0 0 100 84" aria-hidden="true">
                  <path d="M9 64v9a41 10 0 0 0 82 0v-9z" fill={p.color} stroke="#fff" strokeWidth="5" />
                  <path d="M9 64v9a41 10 0 0 0 82 0v-9z" fill="#0004" />
                  <ellipse cx="50" cy="64" rx="41" ry="10" fill={p.color} />
                  <ellipse cx="50" cy="64" rx="41" ry="10" fill="#fff4" />
                  <path d="M32 8h36l3 10q17 6 18 38v9H11v-9q1-32 18-38z" fill={p.color} stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
                  <path d="M71 18q17 6 18 38v9H74q6-26-3-47z" fill="#0002" />
                </svg>
                <span className="pis-pawn-face"><Avatar nick={p.nick} color={p.color} size={80} shadow={false} /></span></>}
                {spot === goal && best === goal && !moves && (
                  <svg className="pis-pawn-crown" viewBox="0 0 46 34" aria-hidden="true"><path d="M4 6l10 9L23 2l9 13L42 6l-4 25H8z" fill="#FFD02B" stroke="#141414" strokeWidth="4" strokeLinejoin="round" /></svg>
                )}
              </span>
              {pawn && people.length <= CROWD && <b className="pis-name" style={{ background: p.color, color: textOn(p.color) }}>{p.nick}</b>}
              {moves
                ? striking
                  ? <span className="pis-strike" aria-hidden><Strike /><Coin text="2x" /></span>
                  : <b className="pis-left">{strike !== null && now.done < strike ? strike - now.done : now.mover.to - spot}</b>
                : p.id === meId && spot !== goal && <b className="pis-you">Você</b>}
            </span>
          )
        })}
      </div>
      {note ? <div className="pis-corner">{note}{room}</div> : room}
      {explore && !walking && (
        <div className="pis-chips" role="group" aria-label="Quem está onde">
          {focus && <button type="button" onClick={() => look(null)}>Ver tudo</button>}
          {!focus && chips.map((p) => (
            <button key={p.id} type="button" className={p.id === meId ? 'is-me' : undefined} onClick={() => look(p.id)} aria-label={`Achar ${p.id === meId ? 'você' : p.nick}, casa ${at.get(p.id)}`}>
              <Avatar nick={p.nick} color={p.color} size={34} shadow={false} disc />{at.get(p.id)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
