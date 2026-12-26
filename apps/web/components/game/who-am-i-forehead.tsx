'use client'

import './who-am-i-forehead.css'
import type { CSSProperties } from 'react'
import { Fingerprint, X } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { textOn } from '@/components/ui/text-on'
import { GameCardBack } from '@/components/table/game-card'
import { useCharacterImage } from '@/components/game/use-character-image'
import { fitText } from '@/components/tv/fit'
import { PAWNS, pawnUrl, type PawnId } from '@/lib/game/content/pistas-pawns'

export interface Discovery { nick: string; color: string; character: string | null; image?: string | null }

/** O boneco de corpo inteiro, pra quem tem desenho nosso. */
function pieceOf(image?: string | null): string | null {
  const id = image?.match(/^\/personagens\/([a-z-]+)\.svg$/)?.[1]
  return id && Object.hasOwn(PAWNS, id) ? pawnUrl(id as PawnId) : null
}

/** A carta grudada na testa: treme, desgruda, vira e mostra quem a pessoa era.
 *  `size` é a largura do rosto; a peça ocupa 1,8 vez isso de altura. */
export function Forehead({ who, size, delay = 0, nameOnly = false }: { who: Discovery; size: number; delay?: number; nameOnly?: boolean }) {
  const photo = useCharacterImage(nameOnly ? null : who.image)
  const name = who.character ?? 'Descobriu!'
  const w = size * 0.94
  const h = size * 1.14
  return (
    <span className="tst" style={{ '--who': who.color, '--on-who': textOn(who.color), '--size': `${size}px`, '--wait': `${delay}ms` } as CSSProperties}>
      <span className="tst-face"><span><Avatar nick={who.nick} color={who.color} size={size} shadow={false} /></span></span>
      <span className="tst-card" style={{ width: w, height: h }}>
        <CardBack />
        <span className={`tst-front ${photo ? '' : 'is-name'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          {photo ? <span className="tst-photo"><img {...photo} /></span> : <><Fingerprint aria-hidden /><Fingerprint aria-hidden /></>}
          <strong style={{ fontSize: photo ? fitText(name, w * 0.8, h * 0.22, size * 0.25, 8) : fitText(name, w * 0.84, h * 0.66, size * 0.42, 8) }}>{name}</strong>
        </span>
      </span>
      {size >= 100 && <b className="tst-nick">{who.nick}</b>}
    </span>
  )
}

const CardBack = () => <span className="tst-back"><GameCardBack modeId="who-am-i" /><b aria-hidden>?</b></span>

/** Estrela de quadrinho. As pontas são sempre as mesmas. */
const star = (spikes: number, inner: number) => Array.from({ length: spikes * 2 }, (_, i) => {
  const r = i % 2 ? inner : 84 + ((i * 7) % 5) * 4
  const a = (i / (spikes * 2)) * Math.PI * 2
  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`
}).join(' ')
const PARTY = star(15, 60)
const HIT = star(9, 46)

/** A cena inteira, por cima da tela e sem pegar toque. Some sozinha. Com
 *  `party`, o fundo explode quando a carta bate. */
export function ForeheadShow({ who, title, tv = false, party = false }: { who: Discovery; title: string; tv?: boolean; party?: boolean }) {
  const piece = pieceOf(who.image)
  const size = tv ? (piece ? 230 : 290) : piece ? 124 : 190
  const pieceH = tv ? 470 : 236
  return (
    <div
      className={`tst-show ${tv ? 'is-tv' : ''} ${party ? 'is-party' : ''}`} role={tv ? undefined : 'status'} aria-hidden={tv || undefined}
      style={{ '--piece': `${pieceH}px`, '--mid': `${Math.round((pieceH * 200) / 224 / 2)}px` } as CSSProperties}
    >
      {party && <><i className="tst-flood" /><svg className="tst-star" viewBox="-100 -100 200 200" aria-hidden><polygon points={PARTY} /></svg></>}
      <h2>{title}</h2>
      <div className={piece ? 'has-piece' : undefined}>
        <span className="tst-person"><Forehead who={who} size={size} nameOnly={!!piece} /></span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {piece && <img className="tst-piece" src={piece} alt="" />}
      </div>
    </div>
  )
}

/** Chute errado na TV: a pessoa vem pro meio, a carta dá um tapa na testa dela e
 *  ela volta. O que ela chutou não é público, então não aparece. `from` é o
 *  rosto dela na mesa, em pixels do palco. */
export function SlapShow({ who, misses, from }: { who: { nick: string; color: string }; misses: number; from: { x: number; y: number; size: number } }) {
  const size = 280
  return (
    <div className="tst-slap" aria-hidden style={{ '--who': who.color, '--on-who': textOn(who.color), '--size': `${size}px`, '--home': `translate(${from.x - 640}px, ${from.y - 390}px) scale(${from.size / size})` } as CSSProperties}>
      <i />
      <div className="tst-target">
        <span className="tst-hurt"><Avatar nick={who.nick} color={who.color} size={size} shadow={false} /></span>
        <b className="tst-nick">{who.nick}</b>
      </div>
      <svg className="tst-hit" viewBox="-100 -100 200 200"><polygon points={HIT} /></svg>
      <span className="tst-hand"><CardBack /></span>
      <p>{Array.from({ length: Math.min(5, misses) }, (_, i) => <X key={i} strokeWidth={5} />)}<strong>{misses === 1 ? '1 erro' : `${misses} erros`}</strong></p>
    </div>
  )
}
