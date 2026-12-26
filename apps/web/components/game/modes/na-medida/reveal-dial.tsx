'use client'

import type { CSSProperties, ReactNode } from 'react'
import type { Player } from '@/components/game/game-types'
import type { MedidaRound } from '@/lib/game/modes/na-medida'
import { Burst } from '@/components/game/shared/burst'
import { BULLSEYE, pointsFor } from '@/lib/game/modes/na-medida-rules'
import { Dial, type Lid } from './dial'
import { DIAL, isCrowded, needlePath, needlesOf, spot } from './dial-geometry'

/** Quando os ponteiros certos cravam, contado do julgamento. O CSS usa o mesmo. */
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

/** A estrela sai do meio dos rostos. */
const BURST_AT = 128

/** Quanto o ponteiro gira, em graus, até deitar no lado mais perto. */
const fallOf = (value: number) => ({ '--fall': value < 50 ? `${(-value * 1.8).toFixed(1)}deg` : `${((100 - value) * 1.8).toFixed(1)}deg`, '--side': value < 50 ? -1 : 1 })
/** O eixo do mostrador visto do rosto, pro rosto cair junto com o ponteiro. */
const hubFrom = (value: number, radius: number, size: number) => {
  const at = spot(value, radius)
  return { '--hub': `${(((DIAL.cx - at.x) / size) * 100 + 50).toFixed(1)}% ${(((DIAL.cy - at.y) / size) * 100 + 50).toFixed(1)}%` }
}

/** Os ponteiros de todo mundo no mesmo mostrador, sempre retos, com o rosto em
 *  cima da própria linha. Com muita gente, quando a tampa abre os rostos se
 *  juntam: um ponteiro por fatia. */
export function RevealDial({ round, people, shown, lid, judged, scored, face, sizes, className = '', still = false }: {
  round: MedidaRound
  /** Quem marcou, na ordem em que entra. */
  people: Player[]
  /** Quantos ponteiros já entraram. */
  shown: number
  lid: Lid
  /** O ponteiro crava, ou desaba: já dá pra ver quem acertou. */
  judged: boolean
  /** Depois da pancada, os pontos. */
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
  const moodOf = (points: number) => (!judged ? '' : points === BULLSEYE ? 'is-bullseye' : points > 0 ? 'is-near' : 'is-far')
  const nailed = judged && !still && needles.some((n) => n.points === BULLSEYE)
  // Ninguém fez ponto: os ponteiros desabam, quicam na base e voltam tontos.
  const flopped = judged && !still && values.length > 0 && values.every((v) => pointsFor(round.target, v) === 0)
  // Todos tremem igual enquanto a tampa mexe: não diz quem está perto.
  const state = still ? 'med-still' : nailed ? 'is-nailed-in' : flopped ? 'is-flopped' : !judged && (lid === 'shaking' || lid === 'open') ? 'is-tense' : ''
  return (
    <Dial
      target={round.target} lid={lid} landed={judged ? values : undefined} className={`${className} ${state}`}
      over={[
        // Atrás dos rostos, e sem encostar no número da fatia.
        nailed && <Burst key="cravou" size="27%" delay={NAILED_MS} color="var(--card)" style={place(round.target, BURST_AT)} />,
        ...needles.flatMap((n) => {
          const who = (index: number, radius: number, className = '') => (
            <span
              key={people[index].id} className={`med-who ${moodOf(n.points)} ${className}`}
              style={{ ...place(n.value, radius), ...swing(n.value, radius, size), ...fallOf(n.value), ...hubFrom(n.value, radius, size), '--hop': `${index * 70}ms` } as CSSProperties}
            >
              {face(people[index], size)}
            </span>
          )
          return [
            ...n.faces.map((f) => who(f.index, f.radius)),
            ...n.pile.map((f) => who(f.index, f.radius, 'is-folded')),
            // Fora do rosto, pra ficar por cima dos vizinhos também.
            scored && n.points > 0 && <b key={`ganho-${n.faces[0].index}`} className="med-gain" style={place(n.value, n.faces[0].radius)}>+{n.points}</b>,
          ]
        }),
      ]}
    >
      {needles.map((n) => {
        const alone = n.faces.length === 1
        const path = needlePath(n.value)
        return (
          <g key={alone ? people[n.faces[0].index].id : `fatia-${n.value}`} className={`med-mark ${moodOf(n.points)}`} style={{ '--who': alone ? people[n.faces[0].index].color : '#141414', ...fallOf(n.value) } as CSSProperties}>
            <path d={path} className="med-mark-edge" />
            <path d={path} />
          </g>
        )
      })}
    </Dial>
  )
}
