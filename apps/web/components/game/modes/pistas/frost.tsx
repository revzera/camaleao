'use client'

import './frost.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import type { GameSound } from '@/lib/hooks/use-game-sounds'

type Person = { nick: string; color: string }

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

/** Sorteio fixo: a nevasca é a mesma no servidor e em todo celular. */
const chance = (i: number, salt: number) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x) }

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

const FLAKES = Array.from({ length: 90 }, (_, i) => ({
  '--y': `${Math.round(chance(i, 1) * 130 - 30)}cqh`, '--s': `${(0.5 + chance(i, 2) ** 2 * 2.6).toFixed(2)}cqmax`,
  '--t': `${(0.55 + chance(i, 3) * 0.7).toFixed(2)}s`, '--d': `${(-chance(i, 4) * 1.6).toFixed(2)}s`,
}) as CSSProperties)
const GUSTS = Array.from({ length: 16 }, (_, i) => ({
  '--y': `${Math.round(i * 7 - 10 + chance(i, 5) * 8)}cqh`, '--w': `${Math.round(30 + chance(i, 6) * 50)}cqw`,
  '--t': `${(0.5 + chance(i, 7) * 0.5).toFixed(2)}s`, '--d': `${(-chance(i, 8)).toFixed(2)}s`,
}) as CSSProperties)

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
        {FLAKES.map((style, i) => <i key={i} style={style} />)}
      </div>
      <div className="frost-victim">
        <IceBlock person={person} size={size} />
        <strong>{mine ? 'Congelaram você!' : `${person.nick} congelou!`}</strong>
        <span>{mine ? 'Você não chuta na próxima pista' : 'Não chuta na próxima pista'}</span>
      </div>
    </div>
  )
}

const PHONE_MS = 3200
/** No celular, por cima da carta e sem travar nenhum toque. */
export function PhoneStorm({ person, mine, delay, onSound }: { person: Person; mine: boolean; delay: number; onSound: (sound: GameSound) => void }) {
  const [step] = useSteps([delay, PHONE_MS])
  const blowing = step === 1
  useEffect(() => {
    if (!blowing) return
    onSound('congela')
    if (mine) try { navigator.vibrate?.([40, 60, 40, 60, 220]) } catch { /* sem suporte */ }
  }, [blowing, mine, onSound])
  return blowing ? <div className="frost-screen" role="status"><FrostStorm person={person} mine={mine} size={210} ms={PHONE_MS} /></div> : null
}
