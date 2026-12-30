'use client'

import { useEffect, useState } from 'react'
import { STOP_LETTERS } from '@/lib/game/modes/stop-rules'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'

/** Quanto do sorteio a letra certa fica parada na tela. */
const LANDED_MS = 1200

/** A letra roda e para. `startsAt` é quando dá pra escrever. */
export function useDraw(expiresAt: number | null, timeSec: number) {
  const startsAt = expiresAt ? expiresAt - timeSec * 1000 : null
  const left = useSecondsLeft(startsAt)
  return { drawing: (left ?? 0) > 0, startsAt }
}

export function RollingLetter({ letter, startsAt, onLand }: { letter: string; startsAt: number; onLand: () => void }) {
  const [shown, setShown] = useState<string | null>(null)
  useEffect(() => {
    const landIn = startsAt - LANDED_MS - Date.now()
    if (landIn <= 0) {
      const now = setTimeout(() => setShown(letter), 0)
      return () => clearTimeout(now)
    }
    let i = Math.floor(Math.random() * STOP_LETTERS.length)
    const roll = setInterval(() => { i += 1; setShown(STOP_LETTERS[i % STOP_LETTERS.length]) }, 90)
    const land = setTimeout(() => { clearInterval(roll); setShown(letter); onLand() }, landIn)
    return () => { clearInterval(roll); clearTimeout(land) }
  }, [letter, startsAt, onLand])
  return <b className="stop-rolling" data-letter={shown ?? ''}>{shown ?? '?'}</b>
}
