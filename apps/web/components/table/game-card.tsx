import type { CSSProperties, ReactNode } from 'react'
import {
  Coins, Eye, Fingerprint, HeartHandshake, MessageSquareQuote, PawPrint, Trophy, VenetianMask, type LucideIcon, Search } from 'lucide-react'
  Coins, Eye, Fingerprint, HeartHandshake, PawPrint, Trophy, VenetianMask, type LucideIcon, Search, Gauge } from 'lucide-react'
import { lookOf } from '@/lib/game/modes/look'
import { ModeArt } from './mode-art'

/** Naipe de cada jogo. */
export const MODE_SUITS: Record<string, LucideIcon> = {
  'word-hint': Eye,
  'hidden-name': VenetianMask,
  'top10-duvido': Trophy,
  'quem-sabe-mais': Coins,
  'who-knows-you': HeartHandshake,
  'who-am-i': Fingerprint,
  'amigo-da-onca': PawPrint,
  'pistas': Search,
  'conversa-fiada': MessageSquareQuote,
  'na-medida': Gauge,
}

function cardColors(modeId: string, dark: boolean): CSSProperties {
  const { card } = lookOf(modeId)
  return (dark
    ? { '--onca-bg': '#141414', '--onca-line': card, '--onca-text': card }
    : { '--onca-bg': card, '--onca-line': '#141414', '--onca-text': '#141414' }) as CSSProperties
}

/** Carta de baralho na cor do jogo. `art` mostra o bicho; sem ele, o texto
 *  ocupa a carta inteira. Tudo escala com a largura. */
export function GameCard({ modeId, art = false, dark = false, label, children, className = '', style }: {
  modeId: string
  art?: boolean
  /** Versão preta, pra virada de resultado. */
  dark?: boolean
  label?: ReactNode
  children?: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const Suit = MODE_SUITS[modeId] ?? Eye
  return (
    <span className={`onca-card game-card ${art ? '' : 'game-card--text'} ${className}`} style={{ ...cardColors(modeId, dark), ...style }}>
      <span className="onca-card-in">
        <span className="onca-index" aria-hidden><Suit strokeWidth={2.4} /></span>
        {art && <ModeArt modeId={modeId} />}
        <span className="game-card-body">
          {label && <small>{label}</small>}
          {children}
        </span>
        <span className="onca-index onca-index--end" aria-hidden><Suit strokeWidth={2.4} /></span>
      </span>
    </span>
  )
}

/** Verso: o naipe do jogo em estampa. */
export function GameCardBack({ modeId, className = '' }: { modeId: string; className?: string }) {
  const Suit = MODE_SUITS[modeId] ?? Eye
  return (
    <span className={`onca-card game-card game-card--back ${className}`} style={{ '--onca-bg': '#F6F2EA', '--onca-line': lookOf(modeId).table } as CSSProperties} aria-hidden>
      <span className="onca-card-in">
        {Array.from({ length: 35 }, (_, i) => <Suit key={i} strokeWidth={2.6} />)}
      </span>
    </span>
  )
}
