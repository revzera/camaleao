import type { ReactNode } from 'react'
import { TvMedal, whoStyle, type TvPerson } from './tv-person'

/** Posições. Com muita gente vira duas colunas, sem esconder ninguém. */
export function TvRanking({ people, value, label, lit = [], many = people.length > 8 }: {
  people: TvPerson[]
  value: (id: string) => ReactNode
  label: string
  lit?: string[]
  /** Duas colunas, mais compactas. */
  many?: boolean
}) {
  return (
    <ol className={`tv-ranking ${many ? 'is-many' : ''}`} aria-label={label}>
      {people.map((p) => (
        <li key={p.id} className={lit.includes(p.id) ? 'is-lit' : undefined} style={whoStyle(p.color)}>
          <TvMedal person={p} size={many ? 32 : 44} />
          <span>{p.nick}</span>
          <b>{value(p.id)}</b>
        </li>
      ))}
    </ol>
  )
}
