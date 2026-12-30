'use client'

import { useEffect, useState } from 'react'
import type { RankPrivate } from '@/lib/game/modes/ranking-maluco'

/** O que a pessoa escreveu e a ordem que mandou. Não vêm no estado da
 *  sala: cada um busca o seu a cada rodada e mudança de fase. */
export function useMyRank(gameId: string, moment: string, phase: string, preview?: RankPrivate): RankPrivate | null {
  const stamp = `${moment}|${phase}`
  const [mine, setMine] = useState<{ stamp: string; data: RankPrivate } | null>(null)
  useEffect(() => {
    if (preview) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      const res = await fetch(`/api/games/${gameId}/ranking`).catch(() => null)
      const data = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data) setMine({ stamp, data })
      else timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [gameId, stamp, preview])
  if (preview) return preview
  // A ordem de uma rodada não pode sobrar na seguinte.
  return mine?.stamp === stamp ? mine.data : null
}
