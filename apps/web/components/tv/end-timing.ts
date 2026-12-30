import type { GameState } from '@/components/game/game-types'
import { PISTAS_END_MS, oncaEndMs } from '@/components/game/tv-timing'
import { TEAMS_END_MS, characterEndMs } from './equipes-timing'
import { fiadaEndMs } from './fiada-timing'
import { impostorRevealMs } from './impostor-timing'
import { MEDIDA_END_MS } from './na-medida-timing'
import { STOP_END_MS } from './stop-timing'
import { LEILAO_END_MS } from './quem-da-menos-timing'
import { RANK_END_MS } from './ranking-maluco-timing'
import { QSM_END_MS } from './quem-sabe-timing'
import { top10EndMs } from './top10-timing'

/** Quanto a TV leva pra contar o fim da partida. O celular espera isso. */
export function tvEndMs(game: GameState): number {
  switch (game.modeId) {
    case 'word-hint':
    case 'hidden-name': return impostorRevealMs(game)
    case 'top10-duvido': return top10EndMs(game.result?.top10Reveal)
    case 'quem-sabe-mais': return QSM_END_MS
    case 'who-knows-you': return TEAMS_END_MS
    case 'who-am-i': return characterEndMs(game.result?.characters ?? [])
    case 'pistas': return PISTAS_END_MS
    case 'conversa-fiada': return fiadaEndMs(!!game.fiada?.bestLie)
    case 'na-medida': return MEDIDA_END_MS
    case 'ranking-maluco': return RANK_END_MS
    case 'stop': return STOP_END_MS
    case 'quem-da-menos': return LEILAO_END_MS
    default: return oncaEndMs(game.result?.oncaAwards?.length ?? 0)
  }
}
