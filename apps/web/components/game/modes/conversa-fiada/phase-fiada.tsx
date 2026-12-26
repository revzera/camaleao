'use client'

import type { GameState } from '@/components/game/game-types'
import { TvHold } from '@/components/game/tv-watch'
import { fiadaRoundMs } from '@/components/tv/fiada-timing'
import type { FiadaState } from '@/lib/game/modes/conversa-fiada'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import type { SendFiada } from './parts'
import { PhaseFiadaReveal } from './phase-reveal'
import { PhaseFiadaVote } from './phase-vote'
import { PhaseFiadaWrite } from './phase-write'
import './fiada.css'

/** As telas da partida. Cada etapa de cada palavra remonta (key no momento),
 *  pra não sobrar texto nem voto da anterior. */
export function PhaseFiada(props: {
  gameId: string
  game: GameState
  fiada: FiadaState
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: SendFiada
  onSound: (sound: GameSound) => void
  onTv: boolean
}) {
  const { fiada, game, onTv } = props
  if (game.phase === 'answering') return <PhaseFiadaWrite key={fiada.moment} {...props} />
  if (game.phase === 'cardVoting') return <PhaseFiadaVote key={fiada.moment} {...props} />
  if (!fiada.lastRound) return null
  return (
    <TvHold key={fiada.moment} on={onTv} ms={fiadaRoundMs(fiada.lastRound)}>
      <PhaseFiadaReveal {...props} round={fiada.lastRound} players={game.players} settled={onTv} />
    </TvHold>
  )
}
