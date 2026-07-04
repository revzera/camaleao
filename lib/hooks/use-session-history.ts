'use client'
import { useCallback, useEffect, useState } from 'react'

export interface SessionHistory {
  wins: number
  losses: number
  games: number
}

const DEFAULT: SessionHistory = { wins: 0, losses: 0, games: 0 }

export function useSessionHistory(roomCode: string, playerId: string) {
  const key = `camaleao_hist_${roomCode}_${playerId}`
  const [history, setHistory] = useState<SessionHistory>(DEFAULT)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) setHistory(JSON.parse(raw) as SessionHistory)
    } catch { /* ignore */ }
  }, [key])

  const addResult = useCallback((won: boolean) => {
    setHistory((prev) => {
      const next: SessionHistory = {
        wins: prev.wins + (won ? 1 : 0),
        losses: prev.losses + (won ? 0 : 1),
        games: prev.games + 1,
      }
      try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* ignore */ }
      return next
    })
  }, [key])

  const reset = useCallback(() => {
    setHistory(DEFAULT)
    try { localStorage.removeItem(key) } catch { /* ignore */ }
  }, [key])

  return { history, addResult, reset }
}
