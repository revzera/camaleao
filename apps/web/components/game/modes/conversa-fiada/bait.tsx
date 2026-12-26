import type { CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { useFacePoints } from '@/components/game/shared/face-points'
import { crowdSpots } from '@/components/tv/crowd'
import type { Player } from '@/components/game/game-types'
import type { FiadaRound } from '@/lib/game/modes/conversa-fiada'
import './bait.css'

/** Todo mundo que votou caiu na mesma mentira. */
export function fooledAll(round: FiadaRound, option: FiadaRound['options'][number]): boolean {
  const votes = round.options.reduce((n, o) => n + o.voterIds.length, 0)
  return !option.truth && votes > 2 && option.voterIds.length === votes
}

const INK = '#141414'

/** O nariz de quem mentiu. Vai dentro da caixa do rosto e cresce com quantos
 *  caíram, até `reach` (em rostos, contando da borda esquerda). */
export function LiarNose({ person, fooled, reach = 1.2, huge = false, still = false }: {
  person: Pick<Player, 'nick' | 'color'>
  fooled: number
  reach?: number
  /** Enganou a sala inteira: nariz do tamanho que for e uma folha na ponta. */
  huge?: boolean
  still?: boolean
}) {
  const { nose: [x, y] } = useFacePoints(person)
  if (!fooled) return null
  const longest = reach - x / 100
  const length = longest * (huge ? 1 : 0.45 + 0.55 * Math.min(1, fooled / 5))
  return (
    <span
      className={`fia-nose ${huge ? 'is-huge' : ''} ${still ? 'is-still' : ''}`} aria-hidden
      style={{ left: `${x}%`, top: `${y}%`, width: `${Math.round(length * 100)}%` } as CSSProperties}
    >
      <i>
        {huge && (
          <svg viewBox="0 0 60 60" stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
            <path d="M22 58C24 46 26 40 30 32" fill="none" /><path d="M30 32C10 34 4 20 4 8C20 8 32 16 30 32Z" fill="#4CB050" /><path d="M30 32C32 18 42 12 56 14C56 28 46 36 30 32Z" fill="#6FCB62" />
          </svg>
        )}
      </i>
    </span>
  )
}

/** O anzol na cabeça de quem caiu. Vai dentro da caixa do rosto. */
export const Caught = () => <span className="fia-caught" aria-hidden><Hook /></span>

function Hook() {
  return (
    <svg className="fia-hook" viewBox="0 0 40 52" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 4V30C20 44 2 44 4 30L11 35" stroke={INK} strokeWidth="11" /><path d="M20 4V30C20 44 2 44 4 30L11 35" stroke="#E6EBF0" strokeWidth="5.500" />
    </svg>
  )
}

/** As linhas que descem da carta até cada enganado; sem ninguém, um anzol vazio.
 *  Mesmas medidas do TvCrowd que vai por cima. */
export function FishingLines({ count, width, height, max }: { count: number; width: number; height: number; max: number }) {
  const spots = count ? crowdSpots(count, width, height, max) : [{ x: width / 2, y: 96, size: 0 }]
  return (
    <div className={`fia-lines ${count ? '' : 'is-empty'}`} aria-hidden>
      {spots.map(({ x, y, size }, i) => <i key={i} style={{ left: x, top: y - size / 2 }}>{!count && <Hook />}</i>)}
    </div>
  )
}

/** No celular: a própria pessoa, de nariz comprido ou fisgada. */
export function MyFate({ me, fooled }: { me: Pick<Player, 'nick' | 'color'>; /** 0 = quem caiu foi ela. */ fooled: number }) {
  return (
    <div className={`fia-fate ${fooled ? '' : 'is-hooked'}`}>
      <span>
        {!fooled && <i className="fia-line"><Hook /></i>}
        <Avatar nick={me.nick} color={me.color} size={92} shadow={false} disc />
        <LiarNose person={me} fooled={fooled} reach={1.75} />
      </span>
    </div>
  )
}
