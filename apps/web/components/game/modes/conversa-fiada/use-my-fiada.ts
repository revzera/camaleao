'use client'

import { useEffect, useState } from 'react'
import type { FiadaPrivate } from '@/lib/game/modes/conversa-fiada'

/** O que só esta pessoa vê. Busca de novo a cada `refreshKey` e insiste se a
 *  rede falhar: sem isso ela não sabe qual definição é a dela. */
export function useMyFiada(gameId: string, refreshKey: string): FiadaPrivate | null {
  const [mine, setMine] = useState<FiadaPrivate | null>(null)
  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      const res = await fetch(`/api/games/${gameId}/fiada`).catch(() => null)
      const data = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data) setMine(data)
      else timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [gameId, refreshKey])
  return mine
}
