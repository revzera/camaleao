import type { ReactNode } from 'react'
import { TvMedal, whoStyle, type TvPerson } from './tv-person'

/** Posições. Com muita gente vira duas colunas, sem esconder ninguém. */
export function TvRanking({ people, value, label, lit = [], mark, tag, many = people.length > 8 }: {
  people: TvPerson[]
  value: (id: string) => ReactNode
  label: string
  lit?: string[]
  /** Classe extra na linha da pessoa, tipo o gelo do Pistas. */
  mark?: (id: string) => string
  /** Desenho antes do número, tipo a moeda do Dobro. */
  tag?: (id: string) => ReactNode
  /** Duas colunas, mais compactas. */
  many?: boolean
}) {
  return (
    <ol className={`tv-ranking ${many ? 'is-many' : ''}`} aria-label={label}>
      {people.map((p) => (
        <li key={p.id} className={[lit.includes(p.id) && 'is-lit', mark?.(p.id)].filter(Boolean).join(' ') || undefined} style={whoStyle(p.color)}>
          <TvMedal person={p} size={many ? 32 : 44} />
          <span>{p.nick}</span>
          {tag?.(p.id)}
          <b>{value(p.id)}</b>
        </li>
      ))}
    </ol>
  )
}
