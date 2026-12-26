'use client'

import './unmask.css'
import { useEffect, useId, type CSSProperties, type ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { GameCard } from '@/components/table/game-card'
import { CardText } from '@/components/table/card-text'
import { textOn } from '@/components/ui/text-on'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import type { GameState } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'

/** `ask`: ninguém sabe ainda, então é igual pra culpado e inocente.
 *  `truth`: quem escapou, contado depois. */
export type UnmaskState = 'ask' | 'guilty' | 'clear' | 'truth'

/** Desenho por cima do rosto. Mede pelo elemento em que está, que precisa ter a
 *  largura do rosto. No Camaleão, a mosca é o teste: camaleão de verdade come. */
export function Unmask({ modeId, state, color }: { modeId: string; state: UnmaskState; color: string }) {
  return (
    <span className={`dsf is-${state}`} style={{ '--who': color } as CSSProperties} aria-hidden>
      {modeId === 'word-hint' ? <Chameleon state={state} /> : <Disguise state={state} />}
      {state === 'clear' && <Halo />}
    </span>
  )
}

const HOOD = 'M120 8C142 18 158 42 166 62C202 80 216 120 212 162C206 216 168 248 120 248C72 248 34 216 28 162C24 120 38 80 74 62C82 42 98 18 120 8Z'
const HOLE = 'M120 90C86 90 58 118 58 154C58 190 86 216 120 216C154 216 182 190 182 154C182 118 154 90 120 90Z'

/** Capuz de camaleão: o rosto fica dentro da boca. O rosto é o círculo de raio
 *  72 em (120, 150). */
function Chameleon({ state }: { state: UnmaskState }) {
  const isChameleon = state === 'guilty' || state === 'truth'
  return (
    <svg className="dsf-cham" viewBox="0 0 240 280">
      {isChameleon && (
        <g className="dsf-hood">
          <path className="dsf-rim" d={HOOD} />
          <path className="dsf-skin" fillRule="evenodd" d={HOOD + HOLE} />
          <path className="dsf-skin dsf-skin--who" fillRule="evenodd" d={HOOD + HOLE} />
          <path className="dsf-skin dsf-skin--card" fillRule="evenodd" d={HOOD + HOLE} />
          {state === 'truth' && <path className="dsf-camo" d={HOOD} />}
          <g className="dsf-marks">
            <path d="M120 24V74M102 42L110 76M138 42L130 76" />
            <circle cx="45" cy="138" r="6" /><circle cx="42" cy="164" r="5" /><circle cx="54" cy="194" r="7" />
            <circle cx="195" cy="138" r="6" /><circle cx="198" cy="164" r="5" /><circle cx="186" cy="194" r="7" />
          </g>
          <path className="dsf-line" d={HOOD + HOLE} />
          {[[58, -4], [182, 5]].map(([x, look]) => (
            <g key={x} className="dsf-eye">
              <circle className="dsf-lid" cx={x} cy="78" r="29" />
              <circle cx={x} cy="78" r="17" fill="#fff" />
              <circle className="dsf-pupil" cx={x + look} cy="76" r="8.500" />
            </g>
          ))}
        </g>
      )}
      {isChameleon && (
        <g transform="translate(120 224) rotate(-52)">
          <path className="dsf-tongue dsf-tongue--rim" d="M0 0H206" />
          <path className="dsf-tongue" d="M0 0H206" />
          <g className="dsf-tip">
            <circle r="17" />
            {state === 'guilty' && <g className="dsf-caught" transform="rotate(52)"><Fly /></g>}
          </g>
        </g>
      )}
      {state !== 'truth' && <g transform="translate(247 62)"><g className="dsf-fly"><Fly /></g></g>}
    </svg>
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
const SHARDS = CRACKS.map(([knee, end], i) => {
  const [nextKnee, nextEnd] = CRACKS[(i + 1) % CRACKS.length]
  const middle = [-54, -3, 43, 91, 143, 195, 251][i] * (Math.PI / 180)
  return {
    path: `M106 104L${knee}L${end}L${nextEnd}L${nextKnee}Z`,
    style: { '--x': `${Math.round(Math.cos(middle) * 100)}px`, '--y': `${Math.round(Math.sin(middle) * 46 - 6)}px`, '--r': `${(i % 2 ? 1 : -1) * (70 + i * 22)}deg` } as CSSProperties,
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
export const PHONE_BEAT_MS: Record<PhoneBeat, number> = { ask: 1000, guilty: 2300, clear: 1400, truth: 1600 }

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
    onSound?.(beat === 'ask' ? 'votacao' : beat === 'clear' ? 'rasgou' : 'leva')
    // Igual pra culpado e inocente.
    if (mine && (beat === 'guilty' || beat === 'clear')) try { navigator.vibrate?.([60, 40, 160]) } catch { /* sem suporte */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat])
  if (!beat) return null

  const people = beat === 'truth' ? impostors : suspect ? [suspect] : []
  const names = people.length ? listNames(people.map((p) => p.nick)) : 'Quem saiu'
  const many = people.length > 1
  const title = beat === 'ask' ? 'Era impostor?' : beat === 'guilty' ? 'Era impostor!' : beat === 'clear' ? 'Não era impostor!' : many ? 'Os impostores eram eles!' : 'O impostor era outro!'
  const lead = beat !== 'truth' ? `Mais votos: ${names}` : beats[0] === 'truth' ? 'Ninguém foi pego' : 'Pegaram a pessoa errada'
  return (
    <div className={`dsf-screen is-${beat}`} role="status">
      <p>{lead}</p>
      <h2 key={beat}>{beat === 'truth' && beats[0] === 'truth' ? (many ? 'Os impostores escaparam!' : 'O impostor escapou!') : title}</h2>
      <div className="dsf-people">
        {people.map((p) => (
          <UnmaskFace key={p.id} person={p} size={many ? 92 : 176}><Unmask key={beat === 'ask' ? 'ask' : 'end'} modeId={modeId} state={beat} color={p.color} /></UnmaskFace>
        ))}
        {beat === 'guilty' && otherName && <OtherName modeId={modeId} name={otherName} />}
      </div>
    </div>
  )
}

function UnmaskFace({ person, size, children }: { person: Person; size: number; children: ReactNode }) {
  return (
    <span className="dsf-face" style={{ '--who': person.color, '--on-who': textOn(person.color), width: size } as CSSProperties}>
      <span className="dsf-disc"><Avatar nick={person.nick} color={person.color} size={size} shadow={false} /></span>
      <b>{person.nick}</b>
      {children}
    </span>
  )
}

function OtherName({ modeId, name }: { modeId: string; name: string }) {
  return <GameCard modeId={modeId} dark label="A carta dizia" className="dsf-card"><CardText>{name}</CardText></GameCard>
}
