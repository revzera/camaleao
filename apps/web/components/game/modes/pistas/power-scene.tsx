'use client'

import { useEffect } from 'react'
import type { Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import type { PistasState } from '@/lib/game/modes/pistas'
import type { Power } from '@/lib/game/modes/pistas-rules'
import { PowerCard } from './card-art'
import { DoubleScene } from './double'
import { ExtraScene } from './extra'
import { FrostStorm } from './frost'
import { MyPeekScene, PeekScene, type PeekedClue } from './peek'
import { POWER_NAMES } from './power-names'
import { Face } from './stage'
import { SwapScene } from './swap'
import { SCENE_MS, type Cast, type UsedPower } from './use-cast'

/** O som entra junto com o impacto de cada cena. */
const HIT: Record<Power, [sound: GameSound, at: number]> = {
  congela: ['congela', 0], trocar: ['redemoinho', 0], extra: ['bola', 0], secreta: ['espiada', 0], dobro: ['raio', 0],
}
export function useHitSound(power: Power, onSound: (sound: GameSound) => void) {
  useEffect(() => {
    const [sound, at] = HIT[power]
    const t = setTimeout(() => onSound(sound), at)
    return () => clearTimeout(t)
  }, [power, onSound])
}

/** Com quem o poder acontece: quem levou o gelo ou, nos outros, quem usou. */
export const affectedId = (used: UsedPower) => used.targetId ?? used.playerId

const GONE = { nick: 'Alguém', color: '#8A8A8A' }

/** O que cada carta faz, por cima da tela inteira. */
export function PowerScene({ cast, pistas, players, meId, size, onSound }: {
  cast: Cast
  pistas: PistasState
  players: Player[]
  /** Sem isto (na TV), ninguém é "você". */
  meId?: string
  size: number
  onSound: (sound: GameSound) => void
}) {
  const { power } = cast.used
  useHitSound(power, onSound)
  const id = affectedId(cast.used)
  const scene = { person: players.find((p) => p.id === id) ?? GONE, mine: id === meId, size }
  switch (power) {
    case 'congela': return <FrostStorm {...scene} size={Math.round(size * 1.4)} ms={SCENE_MS} />
    case 'trocar': return <SwapScene {...scene} before={cast.before} after={pistas} />
    case 'extra': return <ExtraScene {...scene} />
    case 'secreta': return <PeekScene {...scene} />
    case 'dobro': return <DoubleScene {...scene} />
  }
}

const PHONE_FACE = 176
const BUZZ: Record<Power, number[]> = {
  congela: [40, 60, 40, 60, 220], trocar: [30, 40, 30, 40, 90], extra: [0, 500, 120], secreta: [25, 80, 25], dobro: [0, 550, 200, 40, 60],
}

function MyPeek({ clue, onShown, onSound }: { clue: PeekedClue | null; onShown: (spot: number) => void; onSound: (sound: GameSound) => void }) {
  useHitSound('secreta', onSound)
  return <MyPeekScene clue={clue} size={PHONE_FACE} onShown={onShown} />
}

/** No celular. Com TV o show é lá: aqui só passa pra quem o poder pegou. */
export function PhonePower({ cast, pistas, players, meId, onTv, clue, onClueShown, onSound }: {
  cast: Cast
  pistas: PistasState
  players: Player[]
  meId: string
  onTv: boolean
  /** A pista que ESTA pessoa acabou de espiar, do pedido privado dela. */
  clue: PeekedClue | null
  onClueShown: (spot: number) => void
  onSound: (sound: GameSound) => void
}) {
  const { used, acting } = cast
  const mine = affectedId(used) === meId
  useEffect(() => {
    if (acting && mine) try { navigator.vibrate?.(BUZZ[used.power]) } catch { /* sem suporte */ }
  }, [acting, mine, used.power])
  if (onTv && (!mine || !acting)) return null
  const user = players.find((p) => p.id === used.playerId)
  const target = players.find((p) => p.id === used.targetId)
  return (
    <div className="pow-screen" role="status">
      {acting && mine && used.power === 'secreta' ? <MyPeek clue={clue} onShown={onClueShown} onSound={onSound} /> : acting ? <PowerScene cast={cast} pistas={pistas} players={players} meId={meId} size={PHONE_FACE} onSound={onSound} /> : (
        <div className="pow-screen-card">
          {user && <Face person={user} size={84} className="is-user" />}
          <PowerCard power={used.power} />
          <p>{used.playerId === meId ? 'Você' : user?.nick ?? 'Alguém'} usou <b>{POWER_NAMES[used.power]}</b>{target && ` em ${target.id === meId ? 'você' : target.nick}`}</p>
        </div>
      )}
    </div>
  )
}
