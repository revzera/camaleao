import './peek.css'
import type { CSSProperties } from 'react'
import { Eye, KEYHOLE } from './shapes'
import { Face, PowerStage, type PowerSceneProps } from './stage'

const clip = { clipPath: KEYHOLE } as CSSProperties
const CARDS = [0, 1, 2, 3, 4]

/** Pista secreta: o olho abre, a gente entra na fechadura e passa por cartas viradas.
 *  Nada aqui diz qual pista foi: as cartas são todas iguais. */
export function PeekScene({ person, mine, size }: PowerSceneProps) {
  return (
    <PowerStage name="peek" size={size} title={mine ? 'Você espiou uma pista!' : `${person.nick} espiou uma pista!`} note={mine ? 'Só você viu qual' : `Só ${person.nick} viu qual`}>
      <span className="pek-plate" style={clip} />
      <span className="pek-hole" style={clip}>
        <span className="pek-cards">{CARDS.map((i) => <b key={i}>?</b>)}</span>
        <Face person={person} size={Math.round(size * 0.85)} className="pek-face" />
      </span>
      <Eye />
    </PowerStage>
  )
}

/** No celular de quem espiou: a pista nasce coberta e o olho abre em cima dela. */
export function PeekCover() {
  return <i className="pek-cover" aria-hidden><Eye /></i>
}
