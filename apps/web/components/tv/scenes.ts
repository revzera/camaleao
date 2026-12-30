import type { ComponentType } from 'react'
import type { GameState } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { TvImpostor } from './impostor-scene'
import { TvFiada } from './fiada-scene'
import { TvOnca } from './onca-scene'
import { TvPistas } from './pistas-scene'
import { TvQuemSabe } from './quem-sabe-scene'
import { TvTop10 } from './top10-scene'
import { TvMedida } from './na-medida-scene'
import { TvStop } from './stop-scene'
import { TvLeilao } from './quem-da-menos-scene'
import { TvRank } from './ranking-maluco-scene'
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
  'quem-sabe-mais': TvQuemSabe,
  'word-hint': TvImpostor,
  'hidden-name': TvImpostor,
  'top10-duvido': TvTop10,
  'conversa-fiada': TvFiada,
  'na-medida': TvMedida,
  'ranking-maluco': TvRank,
  stop: TvStop,
  'quem-da-menos': TvLeilao,
  'who-knows-you': TvBronexao,
  'who-am-i': TvQuemSouEu,
}
