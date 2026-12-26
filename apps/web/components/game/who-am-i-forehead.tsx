'use client'

import './who-am-i-forehead.css'
import type { CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { textOn } from '@/components/ui/text-on'
import { GameCardBack } from '@/components/table/game-card'
import { useCharacterImage } from '@/components/game/use-character-image'
import { fitText } from '@/components/tv/fit'

export interface Discovery { nick: string; color: string; character: string | null; image?: string | null }

/** A carta grudada na testa: treme, desgruda, vira e mostra quem a pessoa era.
 *  `size` é a largura do rosto; a peça ocupa 1,8 vez isso de altura. */
export function Forehead({ who, size, delay = 0 }: { who: Discovery; size: number; delay?: number }) {
  const photo = useCharacterImage(who.image)
  const name = who.character ?? 'Descobriu!'
  const w = size * 0.94
  const h = size * 1.14
  return (
    <span className="tst" style={{ '--who': who.color, '--on-who': textOn(who.color), '--size': `${size}px`, '--wait': `${delay}ms` } as CSSProperties}>
      <span className="tst-face"><span><Avatar nick={who.nick} color={who.color} size={size} shadow={false} /></span></span>
      <span className="tst-card" style={{ width: w, height: h }}>
        <span className="tst-back"><GameCardBack modeId="who-am-i" /><b aria-hidden>?</b></span>
        <span className="tst-front">
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          {photo && <span className="tst-photo"><img {...photo} /></span>}
          <strong style={{ fontSize: fitText(name, w * 0.84, photo ? h * 0.24 : h * 0.7, size * 0.27, 8) }}>{name}</strong>
        </span>
      </span>
      {size >= 100 && <b className="tst-nick">{who.nick}</b>}
    </span>
  )
}

/** A cena inteira, por cima da tela e sem pegar toque. Some sozinha. */
export function ForeheadShow({ who, title, size, tv = false }: { who: Discovery; title: string; size: number; tv?: boolean }) {
  return (
    <div className={`tst-show ${tv ? 'is-tv' : ''}`} role={tv ? undefined : 'status'} aria-hidden={tv || undefined}>
      <h2>{title}</h2>
      <Forehead who={who} size={size} />
    </div>
  )
}
