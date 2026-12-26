'use client'

import './unmask.css'
import { useEffect, useId, type CSSProperties, type ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { GameCard } from '@/components/table/game-card'
import { CardText } from '@/components/table/card-text'
import { textOn } from '@/components/ui/text-on'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { useFacePoints } from '@/components/game/shared/face-points'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import type { GameState } from '@/components/game/game-types'
import { soundAt, type GameSound } from '@/lib/hooks/use-game-sounds'

/** `ask`: ninguém sabe ainda, então é igual pra culpado e inocente.
 *  `truth`: quem escapou, contado depois. */
export type UnmaskState = 'ask' | 'guilty' | 'clear' | 'truth'

/** Junto com a auréola (`dsf-halo`), a rachadura e a língua (`--go`). Só depois do
 *  veredito: na pergunta, o som é igual pra todo mundo. */
export function unmaskSound(modeId: string, state: 'guilty' | 'clear' | 'truth', onSound: (sound: GameSound) => void) {
  if (state === 'clear') return soundAt(onSound, 'aureola', 700)
  if (modeId !== 'word-hint') return soundAt(onSound, 'disfarce', state === 'truth' ? 500 : 0)
  if (state === 'guilty') onSound('leva')
  return soundAt(onSound, 'lingua', state === 'truth' ? 950 : 750)
}

/** Desenho por cima do rosto. Mede pelo elemento em que está, que precisa ter a
 *  largura do rosto. São duas camadas: a plaquinha do nome fica entre elas. No
 *  Camaleão, a mosca é o teste: quem escapou come, quem foi pego passa vergonha. */
export function Unmask({ modeId, state, person }: { modeId: string; state: UnmaskState; person: { nick: string; color: string } }) {
  const chameleon = modeId === 'word-hint'
  const layer = { className: `dsf is-${state}`, style: { '--who': person.color } as CSSProperties, 'aria-hidden': true }
  return (
    <>
      <span {...layer}>{chameleon ? (state === 'guilty' || state === 'truth') && <Hood hidden={state === 'truth'} /> : <Disguise state={state} />}</span>
      <span {...layer} className={`${layer.className} dsf--top`}>
        {state === 'clear' && <Halo />}
        {chameleon && <Tongues state={state} person={person} />}
      </span>
    </>
  )
}

const HOOD = 'M120 8C142 18 158 42 166 62C202 80 216 120 212 162C206 216 168 248 120 248C72 248 34 216 28 162C24 120 38 80 74 62C82 42 98 18 120 8Z'
const HOLE = 'M120 90C86 90 58 118 58 154C58 190 86 216 120 216C154 216 182 190 182 154C182 118 154 90 120 90Z'

/** Capuz de camaleão em volta do rosto, que é o círculo de raio 72 em (120, 150). */
function Hood({ hidden }: { hidden: boolean }) {
  return (
    <svg className="dsf-cham" viewBox="0 0 240 280">
      <g className="dsf-hood">
        <path className="dsf-rim" d={HOOD} />
        <path className="dsf-skin" fillRule="evenodd" d={HOOD + HOLE} />
        <path className="dsf-skin dsf-skin--who" fillRule="evenodd" d={HOOD + HOLE} />
        <path className="dsf-skin dsf-skin--card" fillRule="evenodd" d={HOOD + HOLE} />
        {hidden && <path className="dsf-camo" d={HOOD} />}
        <g className="dsf-marks">
          <path d="M120 24V66M102 42L108 68M138 42L132 68" />
          <circle cx="45" cy="138" r="6" /><circle cx="42" cy="164" r="5" /><circle cx="54" cy="194" r="7" />
          <circle cx="195" cy="138" r="6" /><circle cx="198" cy="164" r="5" /><circle cx="186" cy="194" r="7" />
        </g>
        <path className="dsf-line" d={HOOD + HOLE} />
        {[[58, -4], [182, 5]].map(([x, look]) => (
          <g key={x}>
            <circle className="dsf-lid" cx={x} cy="78" r="29" />
            <circle cx={x} cy="78" r="17" fill="#fff" />
            <circle className="dsf-pupil" cx={x + look} cy="76" r="8.500" />
            <path className="dsf-droop" d={`M${x - 25} 80A25 25 0 0 1 ${x + 25} 80Z`} />
          </g>
        ))}
      </g>
    </svg>
  )
}

type Point = [number, number]
/** Onde a mosca paira: do lado de quem está sendo julgado ou em cima de quem escapou. */
const PREY: Point = [247, 62]
const PREY_ABOVE: Point = [212, 20]

/** Língua, mosca: tudo que passa na frente da plaquinha do nome. */
function Tongues({ state, person }: { state: UnmaskState; person: { nick: string; color: string } }) {
  const { mouth } = useFacePoints(person)
  // O rosto ocupa 94% do círculo e fica um pouco acima do meio, como no TvMedal.
  const [x, y]: Point = [120 + (mouth[0] - 50) * 1.354, 150 + (mouth[1] - 53) * 1.354]
  const prey = state === 'truth' ? PREY_ABOVE : PREY
  return (
    <svg className="dsf-cham" viewBox="0 0 240 280">
      {state === 'guilty' && <Tongue kind="shot" from={[x, y]} bend={[x + (PREY[0] - x) * 0.8, y + 12]} to={PREY} />}
      {state === 'truth' && <Tongue kind="shot" from={[x, y]} bend={[PREY_ABOVE[0] + 34, y - 6]} to={PREY_ABOVE}><g className="dsf-caught"><Fly /></g></Tongue>}
      <g transform={`translate(${prey.join(' ')})`}><g className="dsf-fly"><Fly /></g></g>
      {state === 'guilty' && <Tongue kind="limp" from={[x, y]} bend={[x + 30, y - 20]} to={[x + 26, y + 7]} />}
    </svg>
  )
}

/** Sai da boca numa curva só, com a ponta de ventosa. */
function Tongue({ kind, from, bend, to, children }: { kind: 'shot' | 'limp'; from: Point; bend: Point; to: Point; children?: ReactNode }) {
  const d = `M${from.join(' ')}Q${bend.join(' ')} ${to.join(' ')}`
  const half = [0, 1].map((i) => from[i] / 4 + bend[i] / 2 + to[i] / 4)
  const turn = (Math.atan2(to[1] - bend[1], to[0] - bend[0]) * 180) / Math.PI
  const move = (at: number[]) => at.map((n, i) => `${(n - to[i]).toFixed(1)}px`).join(', ')
  return (
    <g className={`dsf-tongue is-${kind}`} style={{ '--from': `translate(${move(from)})`, '--half': `translate(${move(half)})` } as CSSProperties}>
      <path className="dsf-lick dsf-lick--rim" pathLength={1} d={d} />
      <path className="dsf-lick" pathLength={1} d={d} />
      <g className="dsf-tip">
        <g transform={`translate(${to.join(' ')})`}>
          <path transform={`rotate(${turn.toFixed(1)})${kind === 'limp' ? ' scale(0.72)' : ''}`} d="M-13 -8C-7 -10 -4 -19 7 -20C18 -21 25 -13 23 -6C22 -2 16 -3 16 0C16 3 22 2 23 6C25 13 18 21 7 20C-4 19 -7 10 -13 8Z" />
          {children}
        </g>
      </g>
    </g>
  )
}

function Fly() {
  return (
    <g className="dsf-bug">
      <g className="dsf-wings"><ellipse cx="-13" cy="-13" rx="14" ry="8" transform="rotate(38 -13 -13)" /><ellipse cx="13" cy="-13" rx="14" ry="8" transform="rotate(-38 13 -13)" /></g>
      <ellipse rx="10" ry="12.500" fill="#141414" stroke="#fff" strokeWidth="2.500" />
      <circle cx="-5" cy="-8" r="4.500" fill="#E14B33" /><circle cx="5" cy="-8" r="4.500" fill="#E14B33" />
    </g>
  )
}

/** Auréola que cai torta na cabeça de quem foi acusado à toa. */
function Halo() {
  return (
    <svg className="dsf-halo" viewBox="0 0 160 60">
      <ellipse cx="80" cy="30" rx="66" ry="19" fill="none" stroke="#141414" strokeWidth="21" />
      <ellipse cx="80" cy="30" rx="66" ry="19" fill="none" stroke="#FFD84A" strokeWidth="12" />
    </svg>
  )
}

const SHELL = 'M100 6C158 6 194 42 194 98 194 160 152 206 100 206 48 206 6 160 6 98 6 42 42 6 100 6Z'
/** Onde o disfarce racha: do meio pra borda, em voltas tortas. */
const CRACKS = [-80, -28, 22, 64, 118, 168, 222].map((deg, i) => {
  const at = (r: number, off = 0) => [106 + Math.cos(((deg + off) * Math.PI) / 180) * r, 104 + Math.sin(((deg + off) * Math.PI) / 180) * r].map((n) => n.toFixed(1)).join(' ')
  return [at(46, i % 2 ? 13 : -11), at(190)]
})
/** Quanto cada caco anda pro lado. Abre rápido e cai reto: não chega no rosto vizinho. */
const ASIDE = [58, 54, 46, -4, -46, -54, -60]
const SHARDS = CRACKS.map(([knee, end], i) => {
  const [nextKnee, nextEnd] = CRACKS[(i + 1) % CRACKS.length]
  return {
    path: `M106 104L${knee}L${end}L${nextEnd}L${nextKnee}Z`,
    style: { '--x': `${ASIDE[i]}px`, '--r': `${Math.sign(ASIDE[i]) * (50 + i * 14)}deg` } as CSSProperties,
  }
})

/** Máscara de vareta na frente do rosto: cobre a cabeça inteira e tem olhos
 *  próprios, então serve em qualquer rosto da galeria. */
function Disguise({ state }: { state: UnmaskState }) {
  const id = useId()
  const face = (
    <>
      <path className="dsf-shell" d={SHELL} />
      <g className="dsf-mask-eyes" transform="translate(0 -26)">
        <path d="M30 88C44 62 76 64 90 92 74 112 42 112 30 88Z" /><path d="M170 88C156 62 124 64 110 92 126 112 158 112 170 88Z" />
        <path d="M62 146C82 172 124 174 146 138 138 186 76 190 62 146Z" />
      </g>
    </>
  )
  const breaks = state === 'guilty' || state === 'truth'
  return (
    <svg className="dsf-mask" viewBox="0 0 200 300">
      <path className="dsf-stick" d="M100 190V290" />
      {!breaks ? face : (
        <>
          <g className="dsf-whole">{face}<path className="dsf-cracks" d={CRACKS.map(([knee, end]) => `M106 104L${knee}L${end}`).join('')} clipPath={`url(#${id}s)`} /></g>
          <clipPath id={`${id}s`}><path d={SHELL} /></clipPath>
          {SHARDS.map((s, i) => (
            <g key={i} className="dsf-shard" style={s.style}>
              <clipPath id={`${id}${i}`}><path d={s.path} /></clipPath>
              <g clipPath={`url(#${id}${i})`}>{face}</g>
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

// ─── No celular, sem TV ───────────────────────────────────────────────────────

type Person = { id: string; nick: string; color: string }
export type PhoneBeat = 'ask' | 'guilty' | 'clear' | 'truth'
export const PHONE_BEAT_MS: Record<PhoneBeat, number> = { ask: 1000, guilty: 2300, clear: 1250, truth: 1750 }

/** Depois do palpite todo mundo já sabe quem foi pego: não repete. */
export function phoneBeats({ result, guesserId }: Pick<GameState, 'result' | 'guesserId'>): PhoneBeat[] {
  if (!result || result.winner === 'none' || guesserId) return []
  if (!result.eliminatedId) return result.impostorIds.length ? ['truth'] : []
  return result.impostorIds.includes(result.eliminatedId) ? ['ask', 'guilty'] : ['ask', 'clear', 'truth']
}

/** A cena toda no celular. Fica no lugar do resultado até acabar. */
export function PhoneUnmask({ modeId, beats, suspect, impostors, otherName, mine = false, onSound, onDone }: {
  modeId: string
  beats: PhoneBeat[]
  suspect?: Person
  impostors: Person[]
  /** Impostor Disfarçado: o nome que estava na carta dele. */
  otherName?: string
  /** É a própria pessoa que levou os votos. */
  mine?: boolean
  onSound?: (sound: GameSound) => void
  onDone: () => void
}) {
  const [step] = useSteps(beats.map((b) => PHONE_BEAT_MS[b]))
  const beat = beats[step] as PhoneBeat | undefined
  useEffect(() => {
    if (!beat) { onDone(); return }
    const quiet = beat !== 'ask' && onSound ? unmaskSound(modeId, beat, onSound) : undefined
    if (beat === 'ask') onSound?.('votacao')
    // Igual pra culpado e inocente.
    if (mine && (beat === 'guilty' || beat === 'clear')) try { navigator.vibrate?.([60, 40, 160]) } catch { /* sem suporte */ }
    return quiet
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat])
  if (!beat) return null

  const people = beat === 'truth' ? impostors : suspect ? [suspect] : []
  const names = people.length ? listNames(people.map((p) => p.nick)) : 'Quem saiu'
  const many = people.length > 1
  const tells = !!otherName && (beat === 'guilty' || beat === 'truth')
  const title = beat === 'ask' ? 'Era impostor?' : beat === 'guilty' ? 'Era impostor!' : beat === 'clear' ? 'Não era impostor!' : many ? 'Os impostores eram eles!' : 'O impostor era outro!'
  const lead = beat !== 'truth' ? `Mais votos: ${names}` : beats[0] === 'truth' ? 'Ninguém foi pego' : 'Pegaram a pessoa errada'
  return (
    <div className={`dsf-screen is-${beat}`} role="status">
      <p>{lead}</p>
      <h2 key={beat}>{beat === 'truth' && beats[0] === 'truth' ? (many ? 'Os impostores escaparam!' : 'O impostor escapou!') : title}</h2>
      <div className={`dsf-people ${many ? 'is-many' : tells ? 'has-card' : ''}`}>
        {people.map((p) => (
          <UnmaskFace key={p.id} person={p} size={many ? 92 : modeId === 'hidden-name' ? 156 : 176}><Unmask key={beat === 'ask' ? 'ask' : 'end'} modeId={modeId} state={beat} person={p} /></UnmaskFace>
        ))}
        {tells && !many && <OtherName modeId={modeId} name={otherName} />}
      </div>
      {tells && many && <OtherName modeId={modeId} name={otherName} many />}
    </div>
  )
}

function UnmaskFace({ person, size, children }: { person: Person; size: number; children: ReactNode }) {
  return (
    <span className="dsf-face" style={{ '--who': person.color, '--on-who': textOn(person.color), width: size, height: size } as CSSProperties}>
      <span className="dsf-disc"><Avatar nick={person.nick} color={person.color} size={Math.round(size * 0.94)} shadow={false} /></span>
      <b>{person.nick}</b>
      {children}
    </span>
  )
}

/** Todo impostor recebe o mesmo nome, então uma carta serve pra todos. */
function OtherName({ modeId, name, many = false }: { modeId: string; name: string; many?: boolean }) {
  return <GameCard modeId={modeId} dark label={many ? 'As cartas diziam' : 'A carta dizia'} className="dsf-card"><CardText>{name}</CardText></GameCard>
}
