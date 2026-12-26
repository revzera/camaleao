'use client'

import './na-medida.css'
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { reducedMotion } from '@/components/game/modes/amigo-da-onca/parts'
import { defaultFace, faceUrl } from '@/lib/game/content/player-faces'
import { useChosenFace } from '@/components/ui/player-faces'
import { bandsOf, DIAL, middle, slice, spot, valueAt } from './dial-geometry'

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
export function Dial({ target, lid, landed, children, over, className = '' }: {
  target: number | null
  lid: Lid
  /** Onde os ponteiros pararam: acende essas fatias e apaga as outras. */
  landed?: number[]
  /** Ponteiros, no desenho (SVG). */
  children?: ReactNode
  /** Rostos, por cima do desenho (HTML). */
  over?: ReactNode
  className?: string
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const bands = target === null ? [] : bandsOf(target).map((b) => ({ ...b, mood: !landed ? '' : landed.some((v) => v >= b.from && v <= b.to) ? 'is-lit' : 'is-out' }))
  return (
    <div className={`med-dial ${className}`}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden>
        <clipPath id={id}><path d={slice(0, 100)} /></clipPath>
        <path d={slice(0, 100, r + 9)} className="med-rim" />
        <path d={slice(0, 100)} className="med-plate" />
        <g clipPath={`url(#${id})`}>
          {bands.map((b) => <path key={b.from} d={slice(b.from, b.to)} className={`med-band med-band--${b.points} ${b.mood}`} />)}
          {ticks('med-ticks')}
          {lid !== 'none' && (
            <g className={`med-lid is-${lid}`}>
              <path d={slice(0, 100)} />
              {ticks('med-lid-ticks')}
            </g>
          )}
        </g>
        {lid === 'open' && bands.map((b) => {
          const [a, z, p] = [spot(b.from, r + 5), spot(b.to, r + 5), spot(middle(b), r + 25)]
          return (
            <g key={b.from} className={`med-number ${b.mood}`}>
              {b.mood === 'is-lit' && <path d={`M${a.x} ${a.y}A${r + 5} ${r + 5} 0 0 1 ${z.x} ${z.y}`} />}
              {/* Fatia cortada pela ponta da régua: o número não cabe. */}
              {(b.to - b.from > 4 || b.points === 4) && <text x={p.x} y={p.y} fontSize={b.mood === 'is-lit' ? 34 : 27}>{b.points}</text>}
            </g>
          )
        })}
        {children}
        <circle cx={cx} cy={cy} r="25" className="med-hub" />
        <circle cx={cx} cy={cy} r="8" className="med-hub-dot" />
      </svg>
      {over}
    </div>
  )
}

/** Quanto dura o giro. O CSS usa o mesmo. */
export const SPIN_MS = 1900

/** O ponteiro roda, cai no ponto secreto e a tampa abre. Só na tela do Medidor. */
export function SpinDial({ target, className = '' }: { target: number; className?: string }) {
  const [spinning, setSpinning] = useState(() => !reducedMotion())
  useEffect(() => {
    if (!spinning) return
    const timer = setTimeout(() => { setSpinning(false); buzz([12, 40, 24]) }, SPIN_MS)
    return () => clearTimeout(timer)
  }, [spinning])
  return (
    <Dial target={target} lid={spinning ? 'closed' : 'open'} className={className}>
      <g className={`med-spin ${spinning ? 'is-spinning' : ''}`} style={{ '--at': `${turnOf(target)}deg` } as CSSProperties}>
        <path d={`M${cx - 9} ${cy}L${cx - 2.5} ${cy - r - 2}h5L${cx + 9} ${cy}Z`} className="med-needle" />
      </g>
    </Dial>
  )
}

export function Opposites({ left, right }: { left: string; right: string }) {
  return <p className="med-sides"><span>{left}</span><span>{right}</span></p>
}

const turnOf = (value: number) => value * 1.8 - 90
/** Onde fica o rosto no ponteiro, contado do eixo. */
const GRIP = { at: 112, size: 62 }

/** Ponteiro com peso: persegue o dedo com uma mola, e balança quando para. */
function useSpring(value: number, held: boolean) {
  const needle = useRef<SVGGElement>(null)
  const grip = useRef<SVGGElement>(null)
  const motion = useRef({ at: turnOf(value), speed: 0 })
  useEffect(() => {
    const goal = turnOf(value)
    const m = motion.current
    const draw = () => {
      needle.current?.setAttribute('transform', `rotate(${m.at.toFixed(2)} ${cx} ${cy})`)
      // O rosto gira ao contrário, pra ficar sempre em pé.
      grip.current?.setAttribute('transform', `rotate(${(-m.at).toFixed(2)} ${cx} ${cy - GRIP.at})`)
    }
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
  return { needle, grip }
}

const KEYS: Record<string, (v: number) => number> = {
  ArrowLeft: (v) => v - 1, ArrowDown: (v) => v - 1, ArrowRight: (v) => v + 1, ArrowUp: (v) => v + 1,
  PageDown: (v) => v - 10, PageUp: (v) => v + 10, Home: () => 0, End: () => 100,
}

function buzz(pattern: number | number[]) {
  try { navigator.vibrate?.(pattern) } catch { /* sem suporte */ }
}

/** Quanto tempo segurar o rosto pra cravar. O CSS do anel usa o mesmo. */
export const NAIL_MS = 750
/** Mexeu mais que isso, está arrastando. */
const DRAG_PX = 7

/** O ponteiro da pessoa, com o rosto e a cor dela. Vai por dedo, mouse ou
 *  teclado. Segurar o rosto parado crava ali. */
export function DialSlider({ value, onChange, onNail, nailed = false, left, right, nick, color }: {
  value: number
  onChange: (value: number) => void
  /** Segurou o rosto até o anel fechar. Sem isto, segurar não faz nada. */
  onNail?: () => void
  /** Este lugar já está confirmado. */
  nailed?: boolean
  left: string
  right: string
  nick: string
  color: string
}) {
  const [held, setHeld] = useState(false)
  const [pressing, setPressing] = useState(false)
  const { needle, grip } = useSpring(value, held)
  // Só o primeiro desenho: depois quem gira é a mola.
  const [first] = useState(() => turnOf(value))
  const box = useRef<HTMLDivElement>(null)
  const press = useRef<{ x: number; y: number; timer?: ReturnType<typeof setTimeout> } | null>(null)
  const clip = useId().replace(/[^a-zA-Z0-9]/g, '')
  const face = faceUrl(useChosenFace(nick, color) ?? defaultFace(nick))

  function endPress() {
    clearTimeout(press.current?.timer)
    press.current = null
    setPressing(false)
  }
  useEffect(() => () => clearTimeout(press.current?.timer), [])

  function set(next: number) {
    const clamped = Math.max(0, Math.min(100, next))
    if (clamped === value) return
    // Um clique no dedo a cada risco do mostrador (onde o celular tem isso).
    if (Math.floor(clamped / 5) !== Math.floor(value / 5)) buzz(5)
    onChange(clamped)
  }
  /** O dedo na medida do desenho, a partir do eixo. */
  function fromHub(e: PointerEvent) {
    const area = box.current!.getBoundingClientRect()
    const scale = area.width / w || 1
    return { dx: (e.clientX - area.left) / scale - cx, dy: (e.clientY - area.top) / scale - cy }
  }
  function follow(e: PointerEvent) {
    const { dx, dy } = fromHub(e)
    // Em cima do eixo qualquer tremida viraria meia volta.
    if (Math.hypot(dx, dy) > 18) set(valueAt(dx, dy))
  }
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ponteiro já solto */ }
    setHeld(true)
    const { dx, dy } = fromHub(e)
    const at = spot(value, GRIP.at)
    if (Math.hypot(dx + cx - at.x, dy + cy - at.y) > GRIP.size / 2 + 8) { follow(e); return }
    // Pegou no rosto: parado, crava; mexeu, arrasta.
    clearTimeout(press.current?.timer)
    press.current = { x: e.clientX, y: e.clientY }
    if (!onNail) return
    setPressing(true)
    press.current.timer = setTimeout(() => { endPress(); setHeld(false); buzz([14, 40, 34]); onNail() }, NAIL_MS)
  }
  function onPointerMove(e: PointerEvent) {
    if (!held) return
    if (press.current) {
      if (Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) < DRAG_PX) return
      endPress()
    }
    follow(e)
  }
  const release = () => { endPress(); setHeld(false) }
  function onKeyDown(e: KeyboardEvent) {
    const move = KEYS[e.key]
    if (!move) return
    e.preventDefault()
    set(move(value))
  }

  const gripY = cy - GRIP.at
  return (
    <div
      ref={box}
      className={`med-slider ${held ? 'is-held' : ''} ${pressing ? 'is-pressing' : ''} ${nailed ? 'is-nailed' : ''}`}
      role="slider"
      tabIndex={0}
      aria-label={`Ponteiro entre ${left} e ${right}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={value === 50 ? 'Bem no meio' : `${value} de 100, mais pra ${value < 50 ? left : right}`}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Dial target={null} lid="closed">
        <g ref={needle} transform={`rotate(${first} ${cx} ${cy})`} style={{ '--who': color } as CSSProperties}>
          <path d={`M${cx - 9} ${cy}L${cx - 2.5} ${cy - r - 2}h5L${cx + 9} ${cy}Z`} className="med-needle" />
          <g ref={grip} transform={`rotate(${-first} ${cx} ${gripY})`}>
            <g className="med-grip">
              <clipPath id={clip}><circle cx={cx} cy={gripY} r={GRIP.size / 2} /></clipPath>
              <circle cx={cx} cy={gripY} r={GRIP.size / 2} className="med-grip-disc" />
              <image href={face} x={cx - GRIP.size / 2} y={gripY - GRIP.size / 2} width={GRIP.size} height={GRIP.size} clipPath={`url(#${clip})`} />
              <circle cx={cx} cy={gripY} r={GRIP.size / 2} className="med-grip-edge" />
              <circle cx={cx} cy={gripY} r={GRIP.size / 2 + 6} pathLength="100" className="med-grip-ring" />
            </g>
          </g>
        </g>
      </Dial>
    </div>
  )
}
