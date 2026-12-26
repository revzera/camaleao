import './peek.css'
import { useEffect, useRef, type CSSProperties } from 'react'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { Eye, KEYHOLE } from './shapes'
import { Face, PowerStage, type PowerSceneProps } from './stage'
import { MY_PEEK_MS } from './use-cast'

const clip = { clipPath: KEYHOLE } as CSSProperties
const CARDS = [0, 1, 2, 3, 4]

/** Pista secreta: o olho abre, a gente entra na fechadura e passa por cartas viradas.
 *  Nada aqui diz qual pista foi: as cartas são todas iguais. */
export function PeekScene({ person, size }: PowerSceneProps) {
  return (
    <PowerStage name="peek" size={size} title={`${person.nick} espiou uma pista!`} note={`Só ${person.nick} viu qual`}>
      <span className="pek-plate" style={clip} />
      <span className="pek-hole" style={clip}>
        <span className="pek-cards">{CARDS.map((i) => <b key={i}>?</b>)}</span>
        <Face person={person} size={Math.round(size * 0.85)} className="pek-face" />
      </span>
      <Eye />
    </PowerStage>
  )
}

/** 1,8 a carta para na fechadura e vira; no fim ela desce pro lugar dela. */
const FLIP_MS = 1800
const DROP_MS = 550
const MY_STEPS = [FLIP_MS, MY_PEEK_MS - FLIP_MS - DROP_MS]

export interface PeekedClue { spot: number; text: string }

/** Só no celular de quem espiou: a carta que passa na fechadura vira e mostra a
 *  pista. `clue` vem do pedido privado e pode atrasar: até lá a carta fica virada. */
export function MyPeekScene({ clue, size, onShown }: { clue: PeekedClue | null; size: number; onShown: (spot: number) => void }) {
  const [step] = useSteps(MY_STEPS)
  const prize = useRef<HTMLDivElement>(null)
  const open = step > 0 && !!clue
  const spot = clue?.spot
  useEffect(() => { if (open && spot !== undefined) onShown(spot) }, [open, spot, onShown])
  const dropping = open && step > 1
  useEffect(() => {
    const card = prize.current
    if (!dropping || !card || reducedMotion()) return
    // O lugar dela está na tela, embaixo da cena.
    const home = document.querySelector('.pis-peeked li.is-held')?.getBoundingClientRect()
    const from = card.getBoundingClientRect()
    if (!home?.width || !from.width) return
    card.style.transform = `translate(${home.left + home.width / 2 - from.left - from.width / 2}px, ${home.top + home.height / 2 - from.top - from.height / 2}px) scale(${Math.min(home.width / from.width, home.height / from.height)})`
  }, [dropping])
  return (
    <>
      <div className={`pek-mine ${open ? 'is-open' : ''}`}>
        <PowerStage name="peek" size={size} title="" note="">
          <span className="pek-plate" style={clip} />
          <span className="pek-hole" style={clip}><span className="pek-cards">{CARDS.map((i) => <b key={i}>?</b>)}</span></span>
          <Eye />
        </PowerStage>
      </div>
      {open && (
        <div className={`pek-prize ${dropping ? 'is-dropping' : ''}`}>
          <div ref={prize}><div className="pek-front"><small>Só você vê</small><b>{clue.spot + 1}</b><p>{clue.text}</p></div></div>
        </div>
      )}
    </>
  )
}

/** No celular de quem espiou, se a pista chegou depois da cena: ela nasce coberta e o olho abre em cima dela. */
export function PeekCover() {
  return <i className="pek-cover" aria-hidden><Eye /></i>
}
