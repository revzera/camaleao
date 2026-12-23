'use client'

import { useEffect, useState } from 'react'

export function useSecondsLeft(expiresAt: number | null): number | null {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!expiresAt) return
    const tick = () => setLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)))
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 250)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [expiresAt])
  return expiresAt ? left : null
}
