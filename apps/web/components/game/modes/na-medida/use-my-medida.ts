'use client'

import { useEffect, useState } from 'react'
import type { MedidaPrivate } from '@/lib/game/modes/na-medida'

/** O ponto secreto (só pro Medidor) e o próprio ponteiro. Não vêm no estado da
 *  sala: cada um busca o seu a cada rodada, troca de régua e mudança de fase. */
export function useMyMedida(gameId: string, moment: string, phase: string, preview?: MedidaPrivate): MedidaPrivate | null {
  const stamp = `${moment}|${phase}`
  const [mine, setMine] = useState<{ stamp: string; data: MedidaPrivate } | null>(null)
  useEffect(() => {
    if (preview) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      const res = await fetch(`/api/games/${gameId}/medida`).catch(() => null)
      const data = res?.ok ? await res.json().catch(() => null) : null
      if (cancelled) return
      if (data) setMine({ stamp, data })
      else timer = setTimeout(load, 1500)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [gameId, stamp, preview])
  if (preview) return preview
  // O segredo de uma régua não pode sobrar na seguinte.
  return mine?.stamp === stamp ? mine.data : null
}
