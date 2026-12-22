'use client'

import { useCallback, useEffect, useState } from 'react'
import { PLAYER_FACES } from '@/lib/game/content/player-faces'

const STORAGE_KEY = 'cml-face'

/** Rosto escolhido neste aparelho, lembrado pra próxima sala. Na primeira vez
 *  vem um sorteado, pra ninguém precisar escolher se não quiser. */
export function useMyFace(): [string, (face: string) => void] {
  const [face, setFace] = useState(PLAYER_FACES[0])

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    const initial = stored && PLAYER_FACES.includes(stored)
      ? stored
      : PLAYER_FACES[Math.floor(Math.random() * PLAYER_FACES.length)]
    const t = setTimeout(() => setFace(initial), 0)
    return () => clearTimeout(t)
  }, [])

  const choose = useCallback((next: string) => {
    setFace(next)
    localStorage.setItem(STORAGE_KEY, next)
  }, [])

  return [face, choose]
}
