import type { ComponentType } from 'react'
import type { GameState } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { TvOnca } from './onca-scene'
import { TvPistas } from './pistas-scene'
import { TvBronexao } from './bronexao-scene'
import { TvQuemSouEu } from './quem-sou-eu-scene'

export interface TvSceneProps {
  game: GameState
  /** A TV abriu já neste ponto: mostra como ficou, sem repetir animação nem som. */
  resumed: boolean
  onSound: (sound: GameSound) => void
}

/** Cenas próprias na TV, por modo. Quem não está aqui aparece com nome, rodada
 *  e placar, e a partida segue nos celulares. Ver docs/modo-tv.md. */
export const TV_SCENES: Record<string, ComponentType<TvSceneProps>> = {
  'amigo-da-onca': TvOnca,
  pistas: TvPistas,
  'who-knows-you': TvBronexao,
  'who-am-i': TvQuemSouEu,
}
