'use client'

import { useEffect, useState } from 'react'
import type { LeilaoPrivate } from '@/lib/game/modes/quem-da-menos'

/** A lista de palavras, pra quem pode ver. Só muda se um pivô sair (`epoch`). */
export function useMyLeilao(gameId: string, epoch: string, skip: boolean, preview?: string[]): string[] | null {
  const [mine, setMine] = useState<{ epoch: string; words: string[] | null } | null>(null)
  useEffect(() => {
    if (skip || preview) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      const res = await fetch(`/api/games/${gameId}/leilao`, { signal: AbortSignal.timeout(8000) }).catch(() => null)
      const data: LeilaoPrivate | null = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data?.words) setMine({ epoch, words: data.words })
      else timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [gameId, epoch, skip, preview])
  if (skip) return null
  if (preview) return preview
  return mine?.epoch === epoch ? mine.words : null
}
