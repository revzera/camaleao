'use client'

import { useEffect, useState } from 'react'
import { reducedMotion } from '@/components/game/modes/amigo-da-onca/parts'
import type { PistasState } from '@/lib/game/modes/pistas'

/** A carta de poder na tela, e depois o que ela faz. */
export const CARD_MS = 1200
export const PHONE_CARD_MS = 800
export const SCENE_MS = 2800
/** No celular de quem espiou, a cena mostra a pista: tem que dar tempo de ler. */
export const MY_PEEK_MS = 5200

export type UsedPower = PistasState['powerLog'][number]
export interface Cast {
  key: string
  used: UsedPower
  /** Como a mesa estava: o Trocar mostra a carta que foi embora. */
  before: PistasState
  /** O poder já saiu da carta. */
  acting: boolean
}

const stampOf = (p: PistasState) => `${p.cardNumber}.${p.powerLog.length}`

/** Carta de poder usada agora. Quem entra no meio não vê a que já passou. */
export function useCast(pistas: PistasState, cardMs: number, meId?: string): Cast | null {
  const [now, setNow] = useState<{ pistas: PistasState; cast: Cast | null }>({ pistas, cast: null })
  if (now.pistas !== pistas) {
    const isNew = stampOf(now.pistas) !== stampOf(pistas) && pistas.powerLog.length > 0
    setNow({ pistas, cast: isNew ? { key: stampOf(pistas), used: pistas.powerLog.at(-1)!, before: now.pistas, acting: false } : now.cast })
  }
  const key = now.cast?.key
  const sceneMs = now.cast?.used.power === 'secreta' && now.cast.used.playerId === meId ? MY_PEEK_MS : SCENE_MS
  useEffect(() => {
    if (!key) return
    const wait = reducedMotion() ? 0 : cardMs
    const patch = (change: (cast: Cast) => Cast | null) => setNow((s) => (s.cast?.key === key ? { ...s, cast: change(s.cast) } : s))
    const act = setTimeout(() => patch((cast) => ({ ...cast, acting: true })), wait)
    const end = setTimeout(() => patch(() => null), wait + sceneMs)
    return () => { clearTimeout(act); clearTimeout(end) }
  }, [key, cardMs, sceneMs])
  return now.cast
}

/** O Trocar já chega com a carta nova: a velha fica na mesa até o redemoinho cobrir. */
export const tableCard = (pistas: PistasState, cast: Cast | null) =>
  (cast?.used.power === 'trocar' && !cast.acting ? cast.before : pistas)
