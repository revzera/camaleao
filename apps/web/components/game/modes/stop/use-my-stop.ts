'use client'

import { useEffect, useState } from 'react'
import type { StopPrivate } from '@/lib/game/modes/stop'

/** O que a pessoa já tinha entregue nesta rodada. Busca uma vez só: dali em
 *  diante quem manda é o que está escrito na tela dela. */
export function useMyStop(gameId: string, round: number, preview?: StopPrivate): string[] | null {
  const [mine, setMine] = useState<{ round: number; answers: string[] } | null>(null)
  useEffect(() => {
    if (preview) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      const res = await fetch(`/api/games/${gameId}/stop`).catch(() => null)
      const data: StopPrivate | null = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data) setMine({ round, answers: data.answers })
      else timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [gameId, round, preview])
  if (preview) return preview.answers
  return mine?.round === round ? mine.answers : null
}
