'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import type { Player } from '@/components/game/game-types'
import type { StopState } from '@/lib/game/modes/stop'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { standings } from '@/components/game/modes/na-medida/standings'

const SUM_AFTER_MS = 900
const STEP_MS = 60
const STEPS = 10

/** O placar de antes da letra, os pontos entrando e, só então, a galera trocando de posição. */
export function useClimb(stop: StopState, points: Record<string, number>, players: Player[], onSound: (sound: GameSound) => void, still = false) {
  // De 0 a STEPS os pontos entram. Depois disso, cada um vai pro seu lugar.
  const [step, setStep] = useState(still ? STEPS + 1 : 0)
  useEffect(() => {
    if (still) return
    let tick: ReturnType<typeof setInterval>
    const start = setTimeout(() => {
      onSound('leva')
      let n = 0
      tick = setInterval(() => { n += 1; setStep(n); if (n > STEPS) clearInterval(tick) }, STEP_MS)
    }, SUM_AFTER_MS)
    return () => { clearTimeout(start); clearInterval(tick) }
  }, [still, onSound])
  const moved = step > STEPS
  const before = Object.fromEntries(Object.entries(stop.scores).map(([id, n]) => [id, n - (points[id] ?? 0)]))
  const started = Object.values(before).some((n) => n > 0)
  const now = standings(stop, players)
  const old = standings({ ...stop, scores: before }, players)
  return now.map((row) => {
    const past = old.find((o) => o.player.id === row.player.id)!
    const gain = points[row.player.id] ?? 0
    return {
      ...(moved ? row : past), gain, at: moved ? now.indexOf(row) : old.indexOf(past),
      score: moved ? row.score : past.score + Math.round((gain * step) / STEPS),
      /** Na primeira letra ninguém tem posição ainda. */
      rank: moved || started ? `${(moved ? row : past).place}º` : '',
      first: (moved ? row.place === 1 && row.score > 0 : past.place === 1 && past.score > 0),
    }
  })
}

export function StopScoreboard({ stop, points, players, nick, onSound }: {
  stop: StopState; points: Record<string, number>; players: Player[]; nick: (id: string) => string; onSound: (sound: GameSound) => void
}) {
  const rows = useClimb(stop, points, players, onSound)
  return (
    <ol className="stop-board" aria-label="Placar" style={{ '--rows': rows.length } as CSSProperties}>
      {rows.map(({ player: p, rank, first, score, at, gain }) => (
        <li key={p.id} className={first ? 'is-first' : undefined} style={{ '--at': at } as CSSProperties}>
          <b>{rank}</b><Avatar nick={p.nick} color={p.color} size={42} shadow={false} disc /><span>{nick(p.id)}</span>
          <em>+{gain}</em><strong>{score}</strong>
        </li>
      ))}
    </ol>
  )
}
