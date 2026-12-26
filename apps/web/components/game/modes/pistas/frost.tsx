'use client'

import './frost.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { chance } from './shapes'
import type { Person } from './stage'

/** Gelo no nome: `is-iced` enquanto está preso e `is-thawing` quando quebra. */
const THAW_MS = 900
export function useIce(ids: string[]): (id: string) => string {
  const [ice, setIce] = useState({ ids, thawing: [] as string[] })
  if (ids.join() !== ice.ids.join()) setIce({ ids, thawing: ice.ids.filter((id) => !ids.includes(id)) })
  const { thawing } = ice
  useEffect(() => {
    if (!thawing.length) return
    const t = setTimeout(() => setIce((now) => ({ ...now, thawing: [] })), THAW_MS)
    return () => clearTimeout(t)
  }, [thawing])
  return (id) => (ids.includes(id) ? 'is-iced' : thawing.includes(id) ? 'is-thawing' : '')
}

/** Cristais de gelo saindo do canto (0,0), num quadro de 200. */
const FERN = (() => {
  const out: string[] = []
  const grow = (x: number, y: number, angle: number, length: number, depth: number) => {
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)]
    out.push(`M${x.toFixed(1)} ${y.toFixed(1)}L${(x + dx * length).toFixed(1)} ${(y + dy * length).toFixed(1)}`)
    if (depth === 0) return
    for (let i = 1; i <= 5; i++) {
      const at = length * (0.12 + i * 0.16)
      for (const side of [-1, 1]) grow(x + dx * at, y + dy * at, angle + side * 1.05, length * (0.4 - i * 0.045), depth - 1)
    }
  }
  ;[0.08, 0.45, 0.79, 1.12, 1.49].forEach((angle, i) => grow(0, 0, angle, [190, 120, 165, 115, 180][i], 2))
  return out.join('')
})()

/** Gelo nos quatro cantos da tela. Não pega toque. */
export function FrostEdges({ still = false }: { still?: boolean }) {
  return (
    <div className={`frost-edges ${still ? 'is-still' : ''}`} aria-hidden>
      {[0, 1, 2, 3].map((i) => <svg key={i} viewBox="0 0 200 200"><path d={FERN} /></svg>)}
    </div>
  )
}

/** Punhados de neve num quadro de 100: cada elemento da tela leva vários flocos. */
const crystal = (x: number, y: number, r: number) => [0, 1, 2].map((i) => {
  const [c, s] = [Math.cos(i * 1.047 + x), Math.sin(i * 1.047 + x)]
  return `M${(x - c * r).toFixed(1)} ${(y - s * r).toFixed(1)}L${(x + c * r).toFixed(1)} ${(y + s * r).toFixed(1)}`
}).join('')
const CLUMPS = [0, 1, 2].map((n) => ({
  dots: Array.from({ length: 9 }, (_, i) => ({ x: Math.round(chance(i, n + 20) * 94), y: Math.round(chance(i, n + 30) * 94), r: +(1.6 + chance(i, n + 40) ** 2 * 5).toFixed(1) })),
  stars: [0, 1].map((i) => crystal(16 + chance(i, n + 50) * 68, 16 + chance(i, n + 60) * 68, 7 + chance(i, n + 70) * 5)).join(''),
}))
const SNOW = Array.from({ length: 26 }, (_, i) => ({
  '--y': `${Math.round((i / 26) * 125 - 38 + chance(i, 1) * 8)}cqh`, '--s': `${(13 + chance(i, 2) * 19).toFixed(1)}cqmax`,
  '--t': `${(0.42 + chance(i, 3) * 0.5).toFixed(2)}s`, '--d': `${(-chance(i, 4) * 1.2).toFixed(2)}s`,
}) as CSSProperties)
const GUSTS = Array.from({ length: 12 }, (_, i) => ({
  '--y': `${Math.round(i * 9 - 14 + chance(i, 5) * 8)}cqh`, '--w': `${Math.round(40 + chance(i, 6) * 60)}cqw`,
  '--t': `${(0.36 + chance(i, 7) * 0.36).toFixed(2)}s`, '--d': `${(-chance(i, 8)).toFixed(2)}s`,
}) as CSSProperties)

/** A rajada que passa na frente de tudo e some com a tela por um instante: uma
 *  mancha branca com as duas pontas rasgadas pelo vento. */
const FINGERS = 7
const squall = (salt: number, inset: number) => {
  const step = 100 / FINGERS
  const tip = (i: number, s: number) => 22 + chance(i, s) ** 1.5 * 72 - inset * 0.8
  const y = (i: number) => +(i * step + (i > 0.5 && i < FINGERS - 0.5 ? (chance(Math.round(i), salt + 5) - 0.5) * step * 0.9 : 0)).toFixed(1)
  const right = Array.from({ length: FINGERS }, (_, i) => `Q${200 + tip(i, salt) * 0.4} ${y(i + 0.15)} ${200 + tip(i, salt)} ${y(i + 0.55)}Q${200 + tip(i, salt) * 0.3} ${y(i + 0.75)} ${196 - inset} ${y(i + 1)}`).join('')
  const left = Array.from({ length: FINGERS }, (_, k) => { const i = FINGERS - k; return `Q${100 - tip(i, salt + 9) * 0.4} ${y(i - 0.15)} ${100 - tip(i, salt + 9)} ${y(i - 0.55)}Q${100 - tip(i, salt + 9) * 0.3} ${y(i - 0.75)} ${104 + inset} ${y(i - 1)}` }).join('')
  return `M104 0H196${right}L104 100${left}Z`
}
const SQUALLS = [80, 95].map((salt) => [squall(salt, 0), squall(salt, 12)])

/** Quem congelou, preso no bloco. */
function IceBlock({ person, size }: { person: Person; size: number }) {
  return (
    <span className="ice-block" style={{ '--ice': `${size}px`, '--who': person.color } as CSSProperties}>
      <span className="ice-face"><Avatar nick={person.nick} color={person.color} size={Math.round(size * 0.66)} shadow={false} /></span>
      <svg viewBox="0 0 200 220" aria-hidden>
        <path d="M26 52L48 30H186L164 52Z" fill="#F4FDFF" fillOpacity=".92" />
        <path d="M164 52L186 30V178L164 202Z" fill="#4AA9E6" fillOpacity=".72" />
        <path d="M26 52H164V202H26Z" fill="#A9E2FB" fillOpacity=".42" stroke="#fff" strokeOpacity=".9" strokeWidth="3" strokeLinejoin="round" />
        <path d="M40 72V132M40 146V154M56 68V98" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        <path className="ice-cracks" d="M164 128L138 138L128 124L112 136M138 138L142 162M26 176L52 168L62 182M100 202L108 184L96 172" fill="none" stroke="#fff" strokeWidth="3.500" strokeLinejoin="round" />
        <path d="M14 54C10 34 28 36 36 30C46 16 62 26 74 24C88 12 104 22 116 18C132 10 146 20 156 18C176 12 200 22 194 44C186 62 176 48 168 64C160 80 152 56 140 60C130 78 118 62 108 62C98 86 88 62 78 64C66 66 62 92 52 66C42 58 38 78 28 66C20 66 14 62 14 54Z" fill="#fff" />
        <path d="M14 54C10 34 28 36 36 30C30 44 60 42 78 42C110 44 150 42 194 38C194 50 184 52 176 52C168 52 170 64 164 68C158 72 152 56 140 60C130 78 118 62 108 62C98 86 88 62 78 64C66 66 62 92 52 66C42 58 38 78 28 66C20 66 14 62 14 54Z" fill="#CDEBFA" />
      </svg>
    </span>
  )
}

/** A nevasca do Congela: varre a tela, o gelo cresce das bordas e prende a pessoa. */
export function FrostStorm({ person, mine = false, size, ms }: { person: Person; mine?: boolean; size: number; ms: number }) {
  return (
    <div className="frost-storm" style={{ '--storm': `${ms}ms` } as CSSProperties}>
      <FrostEdges />
      <div className="frost-wind" aria-hidden>
        {GUSTS.map((style, i) => <b key={i} style={style} />)}
        {SNOW.map((style, i) => (
          <svg key={i} style={style} viewBox="0 0 100 100">
            {CLUMPS[i % 3].dots.map((c, k) => <circle key={k} cx={c.x} cy={c.y} r={c.r} />)}
            <path d={CLUMPS[i % 3].stars} />
          </svg>
        ))}
      </div>
      <div className="frost-victim">
        <IceBlock person={person} size={size} />
        <strong>{mine ? 'Congelaram você!' : `${person.nick} congelou!`}</strong>
        <span>{mine ? 'Você não chuta na próxima pista' : 'Não chuta na próxima pista'}</span>
      </div>
      <div className="frost-squalls" aria-hidden>{SQUALLS.map(([ice, snow]) => <svg key={ice} viewBox="0 0 300 100" preserveAspectRatio="none"><path d={ice} fill="#BFE6FA" /><path d={snow} fill="#fff" /></svg>)}</div>
    </div>
  )
}
