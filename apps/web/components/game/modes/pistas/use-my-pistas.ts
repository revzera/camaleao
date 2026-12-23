'use client'

import { useEffect, useState } from 'react'
import type { PistasPrivate, PistasState } from '@/lib/game/modes/pistas'

/** Mão, pistas espiadas e, pro mediador, a resposta. Nada disso vem no estado
 *  da sala, então cada um busca o seu quando algo que pode ter mudado muda. */
export function useMyPistas(gameId: string, pistas: PistasState, meId: string, preview?: PistasPrivate) {
  const stamp = [pistas.moment, pistas.mediatorId, pistas.handCounts[meId], pistas.usedPowerIds.includes(meId)].join('|')
  const [mine, setMine] = useState<{ moment: string; data: PistasPrivate } | null>(null)
  useEffect(() => {
    if (preview) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      const res = await fetch(`/api/games/${gameId}/pistas`).catch(() => null)
      const data = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data) setMine({ moment: stamp, data })
      else timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [gameId, stamp, preview])
  if (preview) return preview
  if (!mine) return null
  // Resposta e pista espiada são de uma carta só: não podem sobrar na seguinte.
  const sameCard = mine.moment.split('.').slice(0, 2).join('.') === pistas.moment.split('.').slice(0, 2).join('.')
  return sameCard ? mine.data : { ...mine.data, answer: null, peeked: [] }
}
