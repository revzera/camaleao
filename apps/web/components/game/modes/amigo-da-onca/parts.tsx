'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import {
  BriefcaseBusiness, Coins, Crown, Drama, Flame, Frown, Heart, HeartCrack, Hourglass, PartyPopper, Smartphone, type LucideIcon,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { OncaArt, OncaRosettes } from './card-art'
import type { OncaState, Player } from '@/components/game/game-types'

/** Naipe e cores de cada tema. As cores são fixas: a carta é a mesma nos temas
 *  claro e escuro do app. `line` é desenho e moldura; `text`, a pergunta. */
const THEMES: Record<string, { suit: LucideIcon; bg: string; line: string; text: string }> = {
  falsidade: { suit: Drama,             bg: '#43205E', line: '#E3B3F0', text: '#FBEFFF' },
  ego:       { suit: Crown,             bg: '#EDB63F', line: '#3A2208', text: '#2A1805' },
  amor:      { suit: HeartCrack,        bg: '#A3203A', line: '#FFC9BF', text: '#FFF1EC' },
  dinheiro:  { suit: Coins,             bg: '#0E4736', line: '#E9C767', text: '#FBF5DF' },
  vergonha:  { suit: Frown,             bg: '#F2A3A0', line: '#5E1430', text: '#450C22' },
  trabalho:  { suit: BriefcaseBusiness, bg: '#EFE4CB', line: '#24406B', text: '#182C4C' },
  festa:     { suit: PartyPopper,       bg: '#E4602B', line: '#2B1035', text: '#22092B' },
  redes:     { suit: Smartphone,        bg: '#262B86', line: '#8BE0EE', text: '#EFFBFF' },
  caos:      { suit: Flame,             bg: '#1C1614', line: '#FF6A45', text: '#FFEDE5' },
  futuro:    { suit: Hourglass,         bg: '#122A47', line: '#E9B44C', text: '#FFF3DC' },
  adulto:    { suit: Heart,             bg: '#211018', line: '#FF7BAE', text: '#FFEAF2' },
}

/** Carta de baralho: naipe do tema e número da rodada nos cantos. Tudo dentro
 *  dela escala com a largura (cqw), então ela serve de grande a pequena. */
export function OncaCardFace({ text, theme, number, size = 'md' }: {
  text: string
  theme: string
  number: number
  size?: 'sm' | 'md' | 'lg'
}) {
  const { suit: Suit, bg, line, text: textColor } = THEMES[theme] ?? THEMES.caos
  const colors = { '--onca-bg': bg, '--onca-line': line, '--onca-text': textColor } as CSSProperties
  const index = <><b>{number}</b><Suit strokeWidth={2.2} /></>
  return (
    <article className={`onca-card onca-card--${size}`} style={colors}>
      <div className="onca-card-in">
        <span className="onca-index" aria-hidden>{index}</span>
        <OncaArt theme={theme} />
        <p className="onca-card-text">{text}</p>
        <span className="onca-card-rule" aria-hidden><Suit strokeWidth={2} /></span>
        <span className="onca-index onca-index--end" aria-hidden>{index}</span>
      </div>
    </article>
  )
}

/** A carta chega virada pra baixo, bate na mesa e vira. */
export function OncaCardDeal(props: { text: string; theme: string; number: number }) {
  return (
    <div className="onca-deal">
      <div className="onca-sway">
        <div className="onca-flip">
          <OncaCardFace {...props} />
          <div className="onca-flip-back"><OncaCardBack size="md" /></div>
        </div>
      </div>
    </div>
  )
}

/** Empate final: a mesma carta em duas metades que se afastam. */
export function OncaCardTorn(props: { text: string; theme: string; number: number }) {
  return (
    <div className="onca-torn">
      <div className="onca-half onca-half--l"><OncaCardFace {...props} /></div>
      <div className="onca-half onca-half--r" aria-hidden><OncaCardFace {...props} /></div>
    </div>
  )
}

export function OncaCardBack({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  return (
    <div className={`onca-card onca-card--${size}`} aria-hidden>
      <div className="onca-card-in"><OncaRosettes /></div>
    </div>
  )
}

/** 3 meias cartas -> "1½". */
export function formatCards(halves: number): string {
  const whole = Math.floor(halves / 2)
  if (halves % 2 === 0) return String(whole)
  return whole === 0 ? '½' : `${whole}½`
}

export function OncaScoreboard({ onca, players }: { onca: OncaState; players: Player[] }) {
  const byId = new Map(players.map((p) => [p.id, p]))
  const rows = onca.activePlayerIds
    .map((id) => ({ player: byId.get(id), halves: onca.scores[id] ?? 0 }))
    .filter((r): r is { player: Player; halves: number } => !!r.player)
    .sort((a, b) => b.halves - a.halves)
  return (
    <section>
      <h3 className="cml-label" style={{ marginBottom: 8 }}>Cartas: ganha quem juntar {onca.goal}</h3>
      <ul className="onca-score">
        {rows.map(({ player, halves }) => (
          <li key={player.id}>
            <Avatar nick={player.nick} color={player.color} size={32} shadow={false} />
            <span className="onca-score-nick">{player.nick}</span>
            <strong>{formatCards(halves)}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

const REDUCED = '(prefers-reduced-motion: reduce)'
export const reducedMotion = () => window.matchMedia?.(REDUCED).matches ?? false

/** Conta passos no tempo: `delays[i]` é a espera antes do passo i+1. Com
 *  "reduzir movimento" ligado, pula direto pro último. */
export function useSteps(delays: number[]): [step: number, skip: () => void] {
  const [step, setStep] = useState(0)
  const total = delays.length
  const delay = delays[step]
  useEffect(() => {
    if (step >= total) return
    const reduced = reducedMotion()
    const t = setTimeout(() => setStep(reduced ? total : step + 1), reduced ? 0 : delay)
    return () => clearTimeout(t)
  }, [step, total, delay])
  return [step, () => setStep(total)]
}
