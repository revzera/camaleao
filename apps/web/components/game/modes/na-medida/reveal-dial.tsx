'use client'

import type { CSSProperties, ReactNode } from 'react'
import type { Player } from '@/components/game/game-types'
import type { MedidaRound } from '@/lib/game/modes/na-medida'
import { BULLSEYE } from '@/lib/game/modes/na-medida-rules'
import { Dial, type Lid } from './dial'
import { DIAL, faceSpots, threadPath, spot } from './dial-geometry'

/** Os ponteiros de todo mundo no mesmo mostrador. Cada rosto fica do lado de
 *  fora, perto do seu ponteiro; quando junta gente, os rostos abrem em leque e
 *  um fio liga cada um ao lugar certo. */
export function RevealDial({ round, people, shown, lid, scored, face, faceSize, className }: {
  round: MedidaRound
  /** Quem marcou, na ordem em que entra. */
  people: Player[]
  /** Quantos ponteiros já entraram. */
  shown: number
  lid: Lid
  /** Já dá pra ver quem acertou. */
  scored: boolean
  face: (player: Player) => ReactNode
  /** Diâmetro do rosto, na medida do desenho. */
  faceSize: number
  className?: string
}) {
  const values = people.map((p) => round.guesses[p.id])
  const { places, rings } = faceSpots(values, faceSize)
  const arrived = people.slice(0, shown)
  return (
    <Dial
      target={round.target} lid={lid} numbersAt={80} className={className}
      over={arrived.map((p, i) => {
        const at = spot(places[i], rings[i])
        const points = round.points[p.id]
        const mood = !scored ? '' : points === BULLSEYE ? 'is-bullseye' : points > 0 ? 'is-near' : 'is-far'
        return (
          <span
            key={p.id}
            className={`med-who ${mood}`}
            style={{ left: `${(at.x / DIAL.w) * 100}%`, top: `${(at.y / DIAL.h) * 100}%`, '--hop': `${i * 90}ms` } as CSSProperties}
          >
            {face(p)}
          </span>
        )
      })}
    >
      {arrived.map((p, i) => {
        const path = threadPath(values[i], places[i], rings[i] - faceSize / 2)
        return (
          <g key={p.id} className={`med-mark ${scored && round.points[p.id] === 0 ? 'is-far' : ''}`} style={{ '--who': p.color } as CSSProperties}>
            <path d={path} className="med-mark-edge" />
            <path d={path} />
          </g>
        )
      })}
    </Dial>
  )
}
