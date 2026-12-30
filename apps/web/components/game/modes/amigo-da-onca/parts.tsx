'use client'

import { formatCards } from './awards'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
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
export function OncaCardFace({ text, theme, number, size = 'md', className = '' }: {
  /** Sem texto, o desenho ocupa a carta. */
  text?: string
  theme: string
  number?: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const { suit: Suit, bg, line, text: textColor } = THEMES[theme] ?? THEMES.caos
  const colors = { '--onca-bg': bg, '--onca-line': line, '--onca-text': textColor } as CSSProperties
  const index = <>{number !== undefined && <b>{number}</b>}<Suit strokeWidth={2.2} /></>
  return (
    <article className={`onca-card onca-card--${size} ${text ? '' : 'onca-card--bare'} ${className}`} style={colors}>
      <div className="onca-card-in">
        <span className="onca-index" aria-hidden>{index}</span>
        <OncaArt theme={theme} />
        {text && (
          <>
            <p className="onca-card-text">{text}</p>
            <span className="onca-card-rule" aria-hidden><Suit strokeWidth={2} /></span>
          </>
        )}
        <span className="onca-index onca-index--end" aria-hidden>{index}</span>
      </div>
    </article>
  )
}

/** Carta em miniatura, só a cor do tema: é o voto que voa pela mesa. */
export function OncaChip({ theme }: { theme: string }) {
  const { bg, line } = THEMES[theme] ?? THEMES.caos
  return <span className="onca-chip" style={{ background: bg, color: line }} aria-hidden />
}

const DEAL_MS = 3000

/** A carta chega virada pra baixo, vira grande pra todo mundo ler e encolhe pra
 *  mesa sozinha. Um toque adianta. */
export function OncaCardDeal(props: { text: string; theme: string; number: number }) {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setGone(true), DEAL_MS)
    return () => clearTimeout(t)
  }, [])
  if (gone) return null
  return (
    <div className="onca-deal-stage" onPointerDown={() => setGone(true)} aria-hidden>
      <div className="onca-deal">
        <div className="onca-flip">
          <OncaCardFace {...props} size="lg" />
          <div className="onca-flip-back"><OncaCardBack size="lg" /></div>
        </div>
      </div>
    </div>
  )
}

/** Empate final: a mesma carta em duas metades que se afastam. */
export function OncaCardTorn(props: { text?: string; theme: string; number: number }) {
  return (
    <div className="onca-torn">
      <div className="onca-half onca-half--l"><OncaCardFace {...props} /></div>
      <div className="onca-half onca-half--r" aria-hidden><OncaCardFace {...props} /></div>
    </div>
  )
}

export function OncaCardBack({ size = 'sm', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <div className={`onca-card onca-card--${size} ${className}`} aria-hidden>
      <div className="onca-card-in"><OncaRosettes /></div>
    </div>
  )
}

/** As cartas que uma pessoa levou, inteiras e com a pergunta, lado a lado. */
export function OncaDeck({ cards, ownerId, label }: {
  cards: { text: string; theme: string; shares: Record<string, number> }[]
  ownerId: string
  label: string
}) {
  return (
    <ul className="onca-deck" aria-label={label} tabIndex={cards.length > 1 ? 0 : undefined}>
      {cards.map((c, i) => (
        <li key={i}>
          <OncaCardFace text={c.text} theme={c.theme} number={i + 1} />
          {c.shares[ownerId] === 1 && <small>Meia carta</small>}
        </li>
      ))}
    </ul>
  )
}

/** Placar em cartas. Com `votes`, mostra também quem votou em cada um. */
export function OncaScoreboard({ onca, players, votes, votesLabel = 'Votos de', winners = [] }: {
  onca: OncaState
  players: Player[]
  votes?: Record<string, string>
  votesLabel?: string
  winners?: string[]
}) {
  const byId = new Map(players.map((p) => [p.id, p]))
  const rows = onca.activePlayerIds
    .map((id) => ({ player: byId.get(id), halves: onca.scores[id] ?? 0 }))
    .filter((r): r is { player: Player; halves: number } => !!r.player)
    .sort((a, b) => b.halves - a.halves)
  return (
    <section>
      <h3 className="cml-label">Cartas: ganha quem juntar {onca.goal}</h3>
      <ul className="tally">
        {rows.map(({ player, halves }) => {
          const voters = Object.entries(votes ?? {}).filter(([, target]) => target === player.id)
          return (
            <li key={player.id} className={winners.includes(player.id) ? 'is-culprit' : undefined}>
              <Avatar nick={player.nick} color={player.color} size={48} shadow={false} />
              <span className="tally-name">
                <strong>{player.nick}</strong>
                {voters.length > 0 && (
                  // Muita gente se encosta, pra ninguém cair sozinho na outra linha.
                  <span className="onca-voters" style={{ '--lap': `${Math.max(-12, Math.min(2, Math.floor(172 / Math.max(1, voters.length - 1)) - 30))}px` } as CSSProperties}>
                    <small>{votesLabel}</small>
                    {voters.map(([id]) => {
                      const v = byId.get(id)
                      return v && <span key={id} title={v.nick}><Avatar nick={v.nick} color={v.color} size={30} shadow={false} disc /></span>
                    })}
                  </span>
                )}
              </span>
              <span className="tally-score">{formatCards(halves)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** As cartas que alguém levou, em leque. Tocar numa abre ela grande. */
export function OncaFan({ cards }: { cards: { text: string; theme: string }[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const middle = (cards.length - 1) / 2
  const turn = Math.min(10, 56 / cards.length)
  const gap = Math.min(44, 210 / cards.length)
  return (
    <>
      <div className="onca-fan">
        {cards.map((c, i) => (
          <button
            key={i} type="button" aria-label={c.text} onClick={() => setOpen(i)}
            style={{ transform: `translateX(${(i - middle) * gap}px) translateY(${Math.abs(i - middle) ** 2 * (gap / 14)}px) rotate(${(i - middle) * turn}deg)` }}
          >
            <OncaCardFace theme={c.theme} size="sm" />
          </button>
        ))}
      </div>
      <p className="phase-note">Toque numa carta pra reler</p>
      {open !== null && (
        <button type="button" className="onca-open" onClick={() => setOpen(null)} aria-label={`Fechar: ${cards[open].text}`} autoFocus>
          <OncaCardFace {...cards[open]} size="lg" />
        </button>
      )}
    </>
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
  const latest = useRef(delays)
  useEffect(() => { latest.current = delays })
  useEffect(() => {
    if (step >= total) return
    const reduced = reducedMotion()
    const at = Date.now()
    const t = setTimeout(() => setStep(reduced ? total : step + 1), reduced ? 0 : delay)
    // Celular bloqueado para o relógio: na volta, pula pro passo em que a mesa está.
    const wake = () => {
      if (document.hidden) return
      let left = Date.now() - at
      let next = step
      while (next < total && left >= latest.current[next]) left -= latest.current[next++]
      if (next > step) setStep(next)
    }
    document.addEventListener('visibilitychange', wake)
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', wake) }
  }, [step, total, delay])
  return [step, () => setStep(total)]
}
