'use client'

import { useEffect, useState } from 'react'
import {
  Beer, BriefcaseBusiness, Flame, HandCoins, HeartCrack, House, Laugh, PartyPopper, Plane, Smartphone, Tornado,
  type LucideIcon,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { OncaFace, OncaRosettes } from './card-art'
import type { OncaState, Player } from '@/components/game/game-types'

/** O "naipe" da carta é o tema dela. */
const SUITS: Record<string, LucideIcon> = {
  festa: PartyPopper, bebida: Beer, amor: HeartCrack, vergonha: Laugh, dinheiro: HandCoins, celular: Smartphone,
  trabalho: BriefcaseBusiness, viagem: Plane, casa: House, caos: Tornado, adulto: Flame,
}

/** Carta de baralho: naipe do tema e número da rodada nos cantos. Tudo dentro
 *  dela escala com a largura (cqw), então ela serve de grande a pequena. */
export function OncaCardFace({ text, theme, number, size = 'md' }: {
  text: string
  theme: string
  number: number
  size?: 'md' | 'lg'
}) {
  const Suit = SUITS[theme] ?? Tornado
  const index = <><b>{number}</b><Suit strokeWidth={2.2} /></>
  return (
    <article className={`onca-card onca-card--${size}`}>
      <div className="onca-card-in">
        <span className="onca-index" aria-hidden>{index}</span>
        <OncaFace />
        <p className="onca-card-text">{text}</p>
        <span className="onca-card-rule" aria-hidden><Suit strokeWidth={2} /></span>
        <span className="onca-index onca-index--end" aria-hidden>{index}</span>
      </div>
    </article>
  )
}

export function OncaCardBack() {
  return (
    <div className="onca-card onca-card--sm" aria-hidden>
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

/** Conta passos no tempo: `delays[i]` é a espera antes do passo i+1. Com
 *  "reduzir movimento" ligado, pula direto pro último. */
export function useSteps(delays: number[]): [step: number, skip: () => void] {
  const [step, setStep] = useState(0)
  const total = delays.length
  const delay = delays[step]
  useEffect(() => {
    if (step >= total) return
    const reduced = window.matchMedia?.(REDUCED).matches ?? false
    const t = setTimeout(() => setStep(reduced ? total : step + 1), reduced ? 0 : delay)
    return () => clearTimeout(t)
  }, [step, total, delay])
  return [step, () => setStep(total)]
}
