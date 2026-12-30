'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { Avatar } from '@/components/ui/avatar'
import type { Player } from '@/components/game/game-types'
import type { StopState } from '@/lib/game/modes/stop'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { standings } from '@/components/game/modes/na-medida/standings'

const MOVE_AFTER_MS = 1100

/** O placar de antes da letra e, logo depois, a galera trocando de posição. */
export function useClimb(stop: StopState, points: Record<string, number>, players: Player[], onSound: (sound: GameSound) => void, still = false) {
  const [moved, setMoved] = useState(still)
  useEffect(() => {
    if (still) return
    const t = setTimeout(() => { setMoved(true); onSound('leva') }, MOVE_AFTER_MS)
    return () => clearTimeout(t)
  }, [still, onSound])
  const before = Object.fromEntries(Object.entries(stop.scores).map(([id, n]) => [id, n - (points[id] ?? 0)]))
  const now = standings(stop, players)
  const old = standings({ ...stop, scores: before }, players)
  return now.map((row) => {
    const past = old.find((o) => o.player.id === row.player.id)!
    return { ...(moved ? row : past), at: moved ? now.indexOf(row) : old.indexOf(past), gain: points[row.player.id] ?? 0 }
  })
}

export function StopScoreboard({ stop, points, players, nick, onSound }: {
  stop: StopState; points: Record<string, number>; players: Player[]; nick: (id: string) => string; onSound: (sound: GameSound) => void
}) {
  const rows = useClimb(stop, points, players, onSound)
  return (
    <ol className="stop-board" aria-label="Placar" style={{ '--rows': rows.length } as CSSProperties}>
      {rows.map(({ player: p, place, score, at, gain }) => (
        <li key={p.id} className={place === 1 && score > 0 ? 'is-first' : undefined} style={{ '--at': at } as CSSProperties}>
          <b>{place}º</b><Avatar nick={p.nick} color={p.color} size={42} shadow={false} disc /><span>{nick(p.id)}</span>
          <em>+{gain}</em><strong>{score}</strong>
        </li>
      ))}
    </ol>
  )
}
