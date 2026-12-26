'use client'

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import useSound from 'use-sound'

const STORAGE_KEY = 'cml-sound'

// Sons sintetizados pra este projeto, num arquivo só. [início, duração] em ms.
const SPRITE = {
  entrou: [0, 350], vez: [500, 750], voto: [1400, 150], votacao: [1700, 1050], fim: [2900, 1300],
  // Amigo da Onça (scripts/generate-onca-sounds.py)
  carta: [4500, 1050],
  suspense: [5800, 1950],
  leva: [8000, 1900],
  rasgou: [10150, 1700],
  aberto: [12100, 130],
  revota: [12480, 750],
  tique: [13480, 90],
  premio: [13820, 900],
  coroa: [14970, 3400],
  // Pistas
  congela: [18620, 2600],
} satisfies Record<string, [number, number]>
export type GameSound = keyof typeof SPRITE

/** Som pedido antes de o arquivo carregar ainda toca se chegar neste prazo. */
const LATE_MS = 1200

const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
const isOn = () => localStorage.getItem(STORAGE_KEY) !== 'off'

export function useSoundEnabled(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, isOn, () => true)
  const setOn = useCallback((next: boolean) => {
    localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    listeners.forEach((l) => l())
  }, [])
  return [on, setOn]
}

export function useGameSounds() {
  const [soundEnabled] = useSoundEnabled()
  const [play, { sound: loaded }] = useSound('/sounds/jogo.mp3', { sprite: SPRITE, soundEnabled, volume: 0.6 })
  const pending = useRef<{ sound: GameSound; at: number } | null>(null)
  useEffect(() => {
    if (!loaded || !pending.current) return
    if (Date.now() - pending.current.at < LATE_MS) play({ id: pending.current.sound })
    pending.current = null
  }, [loaded, play])
  return useCallback((sound: GameSound) => {
    if (loaded) play({ id: sound })
    else pending.current = { sound, at: Date.now() }
  }, [loaded, play])
}
