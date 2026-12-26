import type { CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { useFacePoints } from '@/components/game/shared/face-points'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { crowdSpots, type Spot } from '@/components/tv/crowd'
import { TvMedal, TvNick } from '@/components/tv/tv-person'
import type { Player } from '@/components/game/game-types'
import type { FiadaRound } from '@/lib/game/modes/conversa-fiada'
import { soundAt, type GameSound } from '@/lib/hooks/use-game-sounds'
import './bait.css'

/** Todo mundo que votou caiu na mesma mentira. */
export function fooledAll(round: FiadaRound, option: FiadaRound['options'][number]): boolean {
  const votes = round.options.reduce((n, o) => n + o.voterIds.length, 0)
  return !option.truth && votes > 2 && option.voterIds.length === votes
}

const INK = '#141414'

/** Um enganado por vez. Com muita gente, o intervalo aperta. */
const FIRST_MS = 750
const RISE_MS = 420
const gapMs = (count: number) => Math.min(240, 1100 / Math.max(1, count))
/** Quando cada um chega lá em cima: é a hora de o nariz dar um tranco. */
export const biteSteps = (count: number, first = FIRST_MS + RISE_MS) => Array.from({ length: count }, (_, i) => (i ? gapMs(count) : first))

/** O som de cada mentira: o anzol puxa, e o nariz cresce no primeiro tranco. */
export function baitSounds(fooled: number, onSound: (sound: GameSound) => void) {
  if (!fooled) return soundAt(onSound, 'bota', FIRST_MS + 250)
  const quiet = [soundAt(onSound, 'fisgou', FIRST_MS), soundAt(onSound, 'nariz', FIRST_MS + RISE_MS)]
  return () => quiet.forEach((stop) => stop())
}

/** O nariz de quem mentiu. Vai dentro da caixa do rosto e cresce um tranco por
 *  enganado, até `reach` (em rostos, contando da borda esquerda). */
export function LiarNose({ person, fooled, reach = 1.2, huge = false, first }: {
  person: Pick<Player, 'nick' | 'color'>
  fooled: number
  reach?: number
  /** Enganou a sala inteira: no último tranco vai até o fim, com uma folha na ponta. */
  huge?: boolean
  /** Espera até o primeiro tranco, em ms. */
  first?: number
}) {
  const { nose: [x, y], skin } = useFacePoints(person)
  const [grown] = useSteps(biteSteps(fooled, first))
  if (!fooled) return null
  const longest = reach - x / 100
  // O nariz normal vai até a carta; o da sala inteira para nela antes de atravessar.
  const near = huge ? 1.24 - x / 100 : longest
  const sizeAt = (n: number) => (n === 0 ? 0 : huge && n === fooled ? longest : near * (0.55 + 0.45 * Math.min(1, n / Math.max(5, fooled))))
  const width = Math.max(near, longest)
  return (
    <span className={`fia-nose ${huge ? 'is-huge' : ''} ${grown ? 'is-out' : ''}`} aria-hidden style={{ left: `${x}%`, top: `${y}%`, '--skin': skin ?? person.color } as CSSProperties}>
      <b />
      <span style={{ width: `${width * 833}%` }}>
        <i style={{ transform: `translateX(${(sizeAt(grown) / width) * 100 - 100}%)` }}>
          {huge && grown === fooled && (
            <svg viewBox="0 0 60 60" stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
              <path d="M22 58C24 46 26 40 30 32" fill="none" /><path d="M30 32C10 34 4 20 4 8C20 8 32 16 30 32Z" fill="#4CB050" /><path d="M30 32C32 18 42 12 56 14C56 28 46 36 30 32Z" fill="#6FCB62" />
            </svg>
          )}
        </i>
      </span>
    </span>
  )
}

function Hook() {
  return (
    <svg className="fia-hook" viewBox="0 0 40 52" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 4V30C20 44 2 44 4 30L11 35" stroke={INK} strokeWidth="11" /><path d="M20 4V30C20 44 2 44 4 30L11 35" stroke="#E6EBF0" strokeWidth="5.500" />
    </svg>
  )
}

/** Bota velha: a sola aberta que nem boca, um dedo de fora e água pingando. */
function Boot() {
  return (
    <svg className="fia-boot" viewBox="0 0 200 190" aria-hidden stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      <g className="fia-drips" fill="#8ED8F8" strokeWidth="4">{[[58, 172], [104, 176], [150, 168]].map(([x, y]) => <path key={x} d={`M${x} ${y - 14}C${x - 9} ${y} ${x - 7} ${y + 8} ${x} ${y + 8}C${x + 7} ${y + 8} ${x + 9} ${y} ${x} ${y - 14}Z`} />)}</g>
      <path d="M44 128L48 156H74V148H150C178 150 188 146 184 138Z" fill="#4A3526" />
      <path d="M150 122C164 118 184 124 184 134C182 144 164 144 148 138Z" fill="#F6D3B0" /><path d="M172 123C178 124 182 128 181 132" fill="none" strokeWidth="4" />
      <path d="M48 24L112 16C112 44 114 66 122 78C142 88 172 90 178 116L152 124L150 138H44C40 100 44 60 48 24Z" fill="#8A5A34" />
      <path d="M42 34C40 20 44 16 54 14L108 8C118 8 120 14 118 26Z" fill="#A9754A" />
      <path d="M110 50L88 54M114 66L92 72M122 80L104 90" fill="none" stroke="#FBE7B2" strokeWidth="7" />
      <path d="M56 92L78 88L82 110L60 114Z" fill="#5E87B8" strokeWidth="4" /><path d="M52 98L60 96M54 108L62 107M76 94L84 92M78 106L86 104" fill="none" strokeWidth="3" />
    </svg>
  )
}

/** De quantos enganados em diante eles ficam pendurados em alturas diferentes. */
export const CROWDED = 7
const floorsOf = (count: number) => (count < CROWDED ? 1 : count < 13 ? 2 : 3)

/** Em andares cabe rosto maior e nome que se lê do sofá. */
export function hungSpots(count: number, width: number, height: number, max: number): Spot[] {
  const floors = floorsOf(count)
  if (floors === 1) return crowdSpots(count, width, height, max)
  const step = width / count
  // O 18 é a plaquinha do nome, que passa do rosto de baixo.
  const size = Math.min((step * floors) / 1.3, (height - 18) / (1.06 + 1.17 * (floors - 1)))
  return Array.from({ length: count }, (_, i) => ({ x: step * (i + 0.5), y: size * (0.56 + 1.17 * (i % floors)), size }))
}

/** Quem caiu, fisgado por linhas que saem da carta. Sem ninguém, vem uma bota. */
export function Fished({ people, width, height, max }: { people: Player[]; width: number; height: number; max: number }) {
  const spots = hungSpots(people.length, width, height, max)
  const floors = floorsOf(people.length)
  const low = floors > 1
  if (!people.length) {
    return <div className="fia-lines is-empty" style={{ width, height }} aria-hidden><i style={{ left: width / 2, top: 34 }}><Hook /><Boot /></i></div>
  }
  return (
    <div className="tv-crowd" style={{ width, height }}>
      <div className="fia-lines" aria-hidden>
        {spots.map(({ x, y, size }, i) => <i key={i} style={{ left: x, top: y - size / 2, animationDelay: `${FIRST_MS + i * gapMs(people.length)}ms` }} />)}
      </div>
      {people.map((p, i) => {
        const { x, y, size } = spots[i]
        const font = low ? 26 - floors * 2 : Math.min(27, Math.max(20, size * 0.19))
        return (
          <div key={p.id} className="tv-person fia-fish" style={{ left: x, top: y, '--head': `${size}px`, '--nick': `${font}px`, animationDelay: `${FIRST_MS + i * gapMs(people.length)}ms`, opacity: p.connected === false ? 0.45 : undefined } as CSSProperties}>
            <span className="tv-face"><TvMedal person={p} size={size} /></span>
            <TvNick person={p} width={(low ? Math.min((width / people.length) * floors - 6, 170) : size * 1.34) - 20} font={font} />
            <span className="fia-caught" aria-hidden><Hook /></span>
          </div>
        )
      })}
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
        <LiarNose person={me} fooled={fooled} reach={1.75} first={450} />
      </span>
    </div>
  )
}
