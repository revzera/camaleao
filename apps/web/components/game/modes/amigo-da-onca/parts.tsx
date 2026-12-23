'use client'

import { useEffect, useState } from 'react'
import {
  Beer, BriefcaseBusiness, Flame, HandCoins, HeartCrack, House, Laugh, PartyPopper, Plane, Smartphone, Tornado,
  type LucideIcon,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import type { OncaState, Player } from '@/components/game/game-types'

/** Uma ilustração por tema. Imagem própria por carta fica pra depois. */
const THEMES: Record<string, { icon: LucideIcon; label: string; fill: string }> = {
  festa:    { icon: PartyPopper,       label: 'Festa',         fill: 'marigold' },
  bebida:   { icon: Beer,              label: 'Bebida',        fill: 'marigold' },
  amor:     { icon: HeartCrack,        label: 'Relacionamento', fill: 'tomato' },
  vergonha: { icon: Laugh,             label: 'Vergonha',      fill: 'plum' },
  dinheiro: { icon: HandCoins,         label: 'Dinheiro',      fill: 'teal' },
  celular:  { icon: Smartphone,        label: 'Celular',       fill: 'indigo' },
  trabalho: { icon: BriefcaseBusiness, label: 'Trabalho',      fill: 'indigo' },
  viagem:   { icon: Plane,             label: 'Viagem',        fill: 'teal' },
  casa:     { icon: House,             label: 'Casa',          fill: 'plum' },
  caos:     { icon: Tornado,           label: 'Caos',          fill: 'tomato' },
  adulto:   { icon: Flame,             label: '+18',           fill: 'tomato' },
}

export function OncaCardFace({ text, theme, compact = false }: { text: string; theme: string; compact?: boolean }) {
  const { icon: Icon, label, fill } = THEMES[theme] ?? THEMES.caos
  return (
    <article className={`onca-card ${compact ? 'onca-card--compact' : ''}`}>
      <div className={`onca-card-art cml-fill-${fill}`}>
        <Icon size={compact ? 26 : 76} strokeWidth={1.8} aria-hidden />
        <span className="onca-card-theme">{label}</span>
      </div>
      <p className="onca-card-text">{text}</p>
    </article>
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
