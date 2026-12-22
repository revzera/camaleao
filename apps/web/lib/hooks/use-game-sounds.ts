'use client'

import { useCallback, useSyncExternalStore } from 'react'
import useSound from 'use-sound'

const STORAGE_KEY = 'cml-sound'

// Sons sintetizados pra este projeto, num arquivo só. [início, duração] em ms.
const SPRITE: Record<string, [number, number]> = { entrou: [0, 350], vez: [500, 750], voto: [1400, 150], votacao: [1700, 1050], fim: [2900, 1300]}
export type GameSound = 'entrou' | 'vez' | 'voto' | 'votacao' | 'fim'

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
  const [play] = useSound('/sounds/jogo.mp3', { sprite: SPRITE, soundEnabled, volume: 0.6 })
  return useCallback((sound: GameSound) => play({ id: sound }), [play])
}
