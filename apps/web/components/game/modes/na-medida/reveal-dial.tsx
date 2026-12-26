'use client'

import type { CSSProperties, ReactNode } from 'react'
import type { Player } from '@/components/game/game-types'
import type { MedidaRound } from '@/lib/game/modes/na-medida'
import { Burst } from '@/components/game/shared/burst'
import { BULLSEYE } from '@/lib/game/modes/na-medida-rules'
import { Dial, type Lid } from './dial'
import { DIAL, isCrowded, needlePath, needlesOf, spot } from './dial-geometry'

/** Quando os ponteiros certos cravam, contado do placar. O CSS usa o mesmo. */
const NAILED_MS = 430

const place = (value: number, radius: number) => {
  const at = spot(value, radius)
  return { left: `${(at.x / DIAL.w) * 100}%`, top: `${(at.y / DIAL.h) * 100}%` }
}

/** Quanto o rosto anda (em % dele mesmo) quando o ponteiro gira um grau. */
const swing = (value: number, radius: number, size: number) => {
  const angle = Math.PI * (1 - value / 100)
  const step = (radius * Math.PI) / 180 / size * 100
  return { '--tx': `${(Math.sin(angle) * step).toFixed(2)}%`, '--ty': `${(Math.cos(angle) * step).toFixed(2)}%` }
}

/** Os ponteiros de todo mundo no mesmo mostrador, sempre retos, com o rosto em
 *  cima da própria linha. Com muita gente, quando a tampa abre os rostos se
 *  juntam: um ponteiro por fatia. */
export function RevealDial({ round, people, shown, lid, scored, face, sizes, className = '', still = false }: {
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
  /** Mostra como ficou, sem animação. */
  still?: boolean
}) {
  const values = people.map((p) => round.guesses[p.id])
  const crowded = isCrowded(values, sizes[0])
  const size = sizes[crowded ? 1 : 0]
  const needles = needlesOf(values, round.target, size, lid === 'open').filter((n) => n.faces[0].index < shown)
  const moodOf = (points: number) => (!scored ? '' : points === BULLSEYE ? 'is-bullseye' : points > 0 ? 'is-near' : 'is-far')
  const nailed = scored && !still && needles.some((n) => n.points === BULLSEYE)
  // Todos tremem igual enquanto a tampa mexe: não diz quem está perto.
  const state = still ? 'med-still' : nailed ? 'is-nailed-in' : !scored && (lid === 'shaking' || lid === 'open') ? 'is-tense' : ''
  return (
    <Dial
      target={round.target} lid={lid} landed={scored ? values : undefined} className={`${className} ${state}`}
      over={[nailed && <Burst key="cravou" size="32%" delay={NAILED_MS} color="var(--card)" style={place(round.target, DIAL.r + 4)} />, ...needles.flatMap((n) => {
        const { more } = n
        const who = (index: number, radius: number, className = '') => (
          <span
            key={people[index].id} className={`med-who ${moodOf(n.points)} ${className}`}
            style={{ ...place(n.value, radius), ...swing(n.value, radius, size), '--hop': `${index * 70}ms` } as CSSProperties}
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
      })]}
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
