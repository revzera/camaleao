import type { CSSProperties, ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { textOn } from '@/components/ui/text-on'
import { crowdSpots, type Spot } from './crowd'

export interface TvPerson { id: string; nick: string; color: string; isHost?: boolean; connected?: boolean }

/** A cor da pessoa, pro CSS montar fundo e brilho em volta dela. */
export const whoStyle = (color: string) => ({ '--who': color, '--on-who': textOn(color) }) as CSSProperties

/** Medalhão: o rosto saindo de um círculo na cor da pessoa. */
export function TvMedal({ person, size }: { person: Pick<TvPerson, 'nick' | 'color'>; size: number }) {
  return (
    <span className="tv-medal" style={{ ...whoStyle(person.color), '--medal': `${size}px` } as CSSProperties}>
      <Avatar nick={person.nick} color={person.color} size={Math.round(size * 0.94)} shadow={false} />
    </span>
  )
}

/** Largura média de uma letra da plaquinha, em relação ao tamanho dela. */
const LETTER = 0.58

/** Nome comprido encolhe um pouco, depois vai pra duas linhas, e só no fim
 *  encolhe mais. `width` é o espaço das letras; `font`, o tamanho normal. */
export function fitNick(nick: string, width: number, font: number, lines: 1 | 2 = 2): { scale: number; two: boolean } {
  const size = (letters: number) => Math.min(font, width / (letters * LETTER))
  const done = (px: number, two: boolean) => ({ scale: Math.max(13, px) / font, two })
  const whole = size(nick.length)
  if (whole >= Math.min(font, 18) || lines === 1) return done(whole, false)
  const words = nick.split(' ')
  // A quebra que deixa a linha maior mais curta.
  const halves = words.slice(1).map((_, i) => Math.max(words.slice(0, i + 1).join(' ').length, words.slice(i + 1).join(' ').length))
  if (halves.length) return done(size(Math.min(...halves)), true)
  return whole >= 14 ? done(whole, false) : done(size(Math.ceil(nick.length / 2) + 1), true)
}

export function TvNick({ person, width, font, lines }: { person: Pick<TvPerson, 'nick' | 'color'>; width: number; font: number; lines?: 1 | 2 }) {
  const { scale, two } = fitNick(person.nick, width, font, lines)
  return <span className={`tv-nick ${two ? 'is-two' : ''}`} style={{ ...whoStyle(person.color), '--nick-fit': scale } as CSSProperties}>{person.nick}</span>
}

export function TvFace({ person, spot, grow = 1, className = '', children }: {
  person: TvPerson
  spot: Spot
  /** Cresce sem trocar o tamanho do rosto, pra dar pra animar. */
  grow?: number
  className?: string
  children?: ReactNode
}) {
  const { x, y, size } = spot
  return (
    <div className={`tv-person ${className}`} style={{ left: x, top: y, '--head': `${size}px`, '--grow': grow, opacity: person.connected === false ? 0.45 : undefined } as CSSProperties}>
      <span className="tv-face"><Avatar nick={person.nick} color={person.color} size={Math.round(size)} /></span>
      <span className="tv-nick" style={{ background: person.color, color: textOn(person.color) }}>{person.nick}</span>
      {children}
    </div>
  )
}

/** Todo mundo da sala, no maior tamanho que couber. */
export function TvCrowd({ people, width, height, max, className, badge }: {
  people: TvPerson[]
  width: number
  height: number
  max?: number
  className?: (person: TvPerson) => string
  badge?: (person: TvPerson) => ReactNode
}) {
  const spots = crowdSpots(people.length, width, height, max)
  return (
    <div className="tv-crowd" style={{ width, height }}>
      {people.map((p, i) => <TvFace key={p.id} person={p} spot={spots[i]} className={className?.(p)}>{badge?.(p)}</TvFace>)}
    </div>
  )
}
