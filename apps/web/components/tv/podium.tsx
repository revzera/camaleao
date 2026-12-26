import './podium.css'
import type { CSSProperties, ReactNode } from 'react'
import { Crown } from 'lucide-react'
import { fitText } from './fit'
import { TvCrowd, type TvPerson } from './tv-person'

export interface PodiumPlace {
  id: string
  /** 1, 2 ou 3. Quem empata repete o número e fica na mesma altura. */
  rank: number
  people: TvPerson[]
  /** Nome do time. Sem ele, valem os nomes embaixo dos rostos. */
  name?: string
  note: string
  /** Cor do degrau. Sem ela, o primeiro fica na cor da carta do modo. */
  color?: string
}

const BLOCKS = [0.45, 0.35, 0.27]

/** Pódio de pessoas ou de times. `open` conta os degraus que já subiram, do
 *  terceiro pro primeiro: com 3, está completo e o primeiro ganha a coroa. */
export function Podium({ places, open, width, height, still = false, renderPeople }: {
  /** Do primeiro pro último. */
  places: PodiumPlace[]
  open: number
  width: number
  height: number
  still?: boolean
  renderPeople?: (people: TvPerson[], width: number, height: number) => ReactNode
}) {
  // O primeiro no meio, o segundo à esquerda, o terceiro à direita.
  const order: PodiumPlace[] = []
  places.forEach((p, i) => (i % 2 ? order.unshift(p) : order.push(p)))
  const gap = 14
  const w = Math.min(380, (width - gap * (places.length - 1)) / Math.max(1, places.length))
  return (
    <ol className={`podium ${still ? 'is-still' : ''}`} style={{ width, height, gap }}>
      {order.map((p) => {
        const step = Math.min(p.rank, 3) - 1
        const block = Math.round(height * BLOCKS[step])
        const crowned = step === 0
        const faces = Math.min(height - block - (crowned ? 70 : 20), crowned ? 230 : 170)
        const up = open >= 3 - step
        return (
          <li key={p.id} className={`${up ? 'is-up' : ''} ${crowned ? 'is-first' : ''}`} style={{ width: w, '--step': p.color } as CSSProperties} aria-hidden={!up}>
            {crowned && <Crown className="podium-crown" size={78} fill="#F4B53F" color="#141414" strokeWidth={1.6} aria-hidden />}
            {renderPeople ? renderPeople(p.people, w, faces) : <TvCrowd people={p.people} width={w} height={faces} max={crowned ? 150 : 115} />}
            <div className="podium-block" style={{ height: block }}>
              {p.name && <h2 style={{ fontSize: fitText(p.name, w - 36, block - 58, crowned ? 50 : 38) }}>{p.name}</h2>}
              <p><b>{p.rank}º</b> {p.note}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
