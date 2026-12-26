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
      <span className="tv-face"><TvMedal person={person} size={size} /></span>
      <span className="tv-nick" style={whoStyle(person.color)}>{person.nick}</span>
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
