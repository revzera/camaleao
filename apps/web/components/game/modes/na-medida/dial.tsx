'use client'

import './na-medida.css'
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { reducedMotion } from '@/components/game/modes/amigo-da-onca/parts'
import { BANDS } from '@/lib/game/modes/na-medida-rules'
import { DIAL, slice, spot, valueAt } from './dial-geometry'

export type Lid = 'closed' | 'shaking' | 'open' | 'none'

const { w, h, cx, cy, r } = DIAL
const TICKS = Array.from({ length: 21 }, (_, i) => i * 5)
const ticks = (className: string) => (
  <g className={className}>
    {TICKS.map((v) => {
      const [a, b] = [spot(v, r - 8), spot(v, r - (v % 25 ? 18 : 30))]
      return <line key={v} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={v % 25 ? 3 : 5} />
    })}
  </g>
)

/** O mostrador. `target` só entra quando já pode ser visto. A tampa gira pra
 *  baixo da base e mostra o alvo com as faixas de pontos. */
export function Dial({ target, lid, numbersAt = 146, children, over, className = '' }: {
  target: number | null
  lid: Lid
  /** Distância do centro onde ficam os números das faixas. */
  numbersAt?: number
  /** Ponteiros, no desenho (SVG). */
  children?: ReactNode
  /** Rostos, por cima do desenho (HTML). */
  over?: ReactNode
  className?: string
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <div className={`med-dial ${className}`}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden>
        <clipPath id={id}><path d={slice(0, 100)} /></clipPath>
        <path d={slice(0, 100, r + 9)} className="med-rim" />
        <path d={slice(0, 100)} className="med-plate" />
        <g clipPath={`url(#${id})`}>
          {target !== null && [...BANDS].reverse().map((b) => (
            <path key={b.points} d={slice(target - b.reach, target + b.reach)} className={`med-band med-band--${b.points}`} />
          ))}
          {ticks('med-ticks')}
          {target !== null && BANDS.flatMap((b, i) => {
            const inner = i ? BANDS[i - 1].reach : -b.reach
            const middle = (inner + b.reach) / 2
            return (i ? [target - middle, target + middle] : [target]).filter((v) => v > 1.5 && v < 98.5).map((v) => {
              const p = spot(v, numbersAt)
              return <text key={`${b.points}-${v}`} x={p.x} y={p.y} className={`med-number med-number--${b.points}`} fontSize={numbersAt > 110 ? 21 : 14}>{b.points}</text>
            })
          })}
          {lid !== 'none' && (
            <g className={`med-lid is-${lid}`}>
              <path d={slice(0, 100)} />
              {ticks('med-lid-ticks')}
            </g>
          )}
        </g>
        {children}
        <circle cx={cx} cy={cy} r="25" className="med-hub" />
        <circle cx={cx} cy={cy} r="8" className="med-hub-dot" />
      </svg>
      {over}
    </div>
  )
}

export function Opposites({ left, right }: { left: string; right: string }) {
  return <p className="med-sides"><span>{left}</span><span>{right}</span></p>
}

const turnOf = (value: number) => value * 1.8 - 90

/** Ponteiro com peso: persegue o dedo com uma mola, e balança quando para. */
function useSpring(value: number, held: boolean) {
  const needle = useRef<SVGGElement>(null)
  const motion = useRef({ at: turnOf(value), speed: 0 })
  useEffect(() => {
    const goal = turnOf(value)
    const m = motion.current
    const draw = () => needle.current?.setAttribute('transform', `rotate(${m.at.toFixed(2)} ${cx} ${cy})`)
    if (reducedMotion()) { m.at = goal; m.speed = 0; draw(); return }
    const [pull, brake] = held ? [900, 48] : [240, 15]
    let last = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      // Passos curtos: num celular lento a mola não pode explodir.
      for (let left = Math.min(0.05, Math.max(0, (now - last) / 1000)); left > 0; left -= 0.008) {
        const dt = Math.min(0.008, left)
        m.speed += ((goal - m.at) * pull - m.speed * brake) * dt
        m.at += m.speed * dt
        if (Math.abs(m.at) > 90) { m.at = Math.sign(m.at) * 90; m.speed *= -0.35 }
      }
      last = now
      const still = Math.abs(goal - m.at) < 0.05 && Math.abs(m.speed) < 0.5
      if (still) { m.at = goal; m.speed = 0 }
      draw()
      if (!still) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [value, held])
  return needle
}

const KEYS: Record<string, (v: number) => number> = {
  ArrowLeft: (v) => v - 1, ArrowDown: (v) => v - 1, ArrowRight: (v) => v + 1, ArrowUp: (v) => v + 1,
  PageDown: (v) => v - 10, PageUp: (v) => v + 10, Home: () => 0, End: () => 100,
}

/** O ponteiro da pessoa, na cor dela. Vai por dedo, mouse ou teclado. */
export function DialSlider({ value, onChange, held, onHold, left, right, color, disabled = false }: {
  value: number
  onChange: (value: number) => void
  held: boolean
  onHold: (held: boolean) => void
  left: string
  right: string
  color: string
  disabled?: boolean
}) {
  const needle = useSpring(value, held)
  // Só o primeiro desenho: depois quem gira é a mola.
  const [first] = useState(() => `rotate(${turnOf(value)} ${cx} ${cy})`)
  const box = useRef<HTMLDivElement>(null)

  function set(next: number) {
    const clamped = Math.max(0, Math.min(100, next))
    if (clamped === value) return
    // Um clique no dedo a cada risco do mostrador (onde o celular tem isso).
    if (Math.floor(clamped / 5) !== Math.floor(value / 5)) { try { navigator.vibrate?.(5) } catch { /* sem suporte */ } }
    onChange(clamped)
  }
  function follow(e: PointerEvent) {
    const area = box.current!.getBoundingClientRect()
    const scale = area.width / w
    const [dx, dy] = [e.clientX - area.left - cx * scale, e.clientY - area.top - cy * scale]
    // Em cima do eixo qualquer tremida viraria meia volta.
    if (Math.hypot(dx, dy) > 18 * scale) set(valueAt(dx, dy))
  }
  function onKeyDown(e: KeyboardEvent) {
    const move = KEYS[e.key]
    if (!move || disabled) return
    e.preventDefault()
    set(move(value))
  }

  return (
    <div
      ref={box}
      className={`med-slider ${held ? 'is-held' : ''}`}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={`Ponteiro entre ${left} e ${right}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={value === 50 ? 'Bem no meio' : `${value} de 100, mais pra ${value < 50 ? left : right}`}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        if (disabled) return
        try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ponteiro já solto */ }
        onHold(true)
        follow(e)
      }}
      onPointerMove={(e) => { if (held && !disabled) follow(e) }}
      onPointerUp={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
    >
      <Dial target={null} lid="closed">
        <g ref={needle} transform={first} style={{ '--who': color } as CSSProperties}>
          <path d={`M${cx - 9} ${cy}L${cx - 2.5} ${cy - r - 2}h5L${cx + 9} ${cy}Z`} className="med-needle" />
          <circle cx={cx} cy={cy - 118} r="23" className="med-grip" />
          <path d={`M${cx - 6} ${cy - 126}v16M${cx} ${cy - 126}v16M${cx + 6} ${cy - 126}v16`} className="med-grip-lines" />
        </g>
      </Dial>
    </div>
  )
}
