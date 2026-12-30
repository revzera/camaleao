'use client'

import { useEffect } from 'react'

interface Deadlines { votingExpiresAt?: number | null; turnExpiresAt?: number | null; guessExpiresAt?: number | null }

/** Venceu o prazo: consulta na hora. É a consulta que faz o servidor virar a fase. */
export function useExpiryRefetch(game: Deadlines | null | undefined, refetch: () => unknown) {
  const at = Math.min(...[game?.votingExpiresAt, game?.turnExpiresAt, game?.guessExpiresAt].map((t) => t || Infinity))
  useEffect(() => {
    if (at === Infinity) return
    // Um pouco depois, e espalhado, pra sala inteira não pedir no mesmo instante.
    const t = setTimeout(refetch, Math.max(0, at - Date.now()) + 250 + Math.random() * 600)
    return () => clearTimeout(t)
  }, [at, refetch])
}
