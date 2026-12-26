'use client'

import type { CSSProperties, ReactNode } from 'react'
import type { Player } from '@/components/game/game-types'
import type { MedidaRound } from '@/lib/game/modes/na-medida'
import { BULLSEYE } from '@/lib/game/modes/na-medida-rules'
import { Dial, type Lid } from './dial'
import { DIAL, isCrowded, needlePath, needlesOf, spot } from './dial-geometry'

const place = (value: number, radius: number) => {
  const at = spot(value, radius)
  return { left: `${(at.x / DIAL.w) * 100}%`, top: `${(at.y / DIAL.h) * 100}%` }
}

/** Os ponteiros de todo mundo no mesmo mostrador, sempre retos, com o rosto em
 *  cima da própria linha. Com muita gente, quando a tampa abre os rostos se
 *  juntam: um ponteiro por fatia. */
export function RevealDial({ round, people, shown, lid, scored, face, sizes, className }: {
  round: MedidaRound
  /** Quem marcou, na ordem em que entra. */
  people: Player[]
  /** Quantos ponteiros já entraram. */
  shown: number
  lid: Lid
  /** Já dá pra ver quem acertou. */
  scored: boolean
  face: (player: Player, size: number) => ReactNode
  /** Diâmetro do rosto, na medida do desenho: com pouca e com muita gente. */
  sizes: [few: number, many: number]
  className?: string
}) {
  const values = people.map((p) => round.guesses[p.id])
  const crowded = isCrowded(values, sizes[0])
  const size = sizes[crowded ? 1 : 0]
  const needles = needlesOf(values, round.target, size, lid === 'open').filter((n) => n.faces[0].index < shown)
  const moodOf = (points: number) => (!scored ? '' : points === BULLSEYE ? 'is-bullseye' : points > 0 ? 'is-near' : 'is-far')
  return (
    <Dial
      target={round.target} lid={lid} landed={scored ? values : undefined} className={className}
      over={needles.flatMap((n) => {
        const { more } = n
        const who = (index: number, radius: number, className = '') => (
          <span
            key={people[index].id} className={`med-who ${moodOf(n.points)} ${className}`}
            style={{ ...place(n.value, radius), '--hop': `${index * 70}ms` } as CSSProperties}
          >
            {face(people[index], size)}
          </span>
        )
        return [
          ...n.faces.map((f) => who(f.index, f.radius)),
          ...(more ? more.indexes.map((i) => who(i, more.radius, 'is-folded')) : []),
          more && <span key={`mais-${n.value}`} className={`med-more ${moodOf(n.points)}`} style={{ ...place(n.value, more.radius), width: `${(size / DIAL.w) * 100}%` }}>+{more.indexes.length}</span>,
          // Fora do rosto, pra ficar por cima dos vizinhos também.
          scored && n.points > 0 && <b key={`ganho-${n.faces[0].index}`} className="med-gain" style={place(n.value, n.faces[0].radius)}>+{n.points}</b>,
        ]
      })}
    >
      {needles.map((n) => {
        const alone = n.faces.length === 1
        const path = needlePath(n.value)
        return (
          <g key={alone ? people[n.faces[0].index].id : `fatia-${n.value}`} className={`med-mark ${moodOf(n.points)}`} style={{ '--who': alone ? people[n.faces[0].index].color : '#141414' } as CSSProperties}>
            <path d={path} className="med-mark-edge" />
            <path d={path} />
          </g>
        )
      })}
    </Dial>
  )
}
