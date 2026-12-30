import type { GameMode } from '../types'
import { wordHintMode } from './word-hint'
import { hiddenNameMode } from './hidden-name'
import { top10DuvidoMode } from './top10-duvido'
import { whoKnowsYouMode } from './who-knows-you'
import { whoAmIMode } from './who-am-i'
import { quemSabeMaisMode } from './quem-sabe-mais'
import { amigoDaOncaMode } from './amigo-da-onca'
import { pistasMode } from './pistas'
import { conversaFiadaMode } from './conversa-fiada'
import { naMedidaMode } from './na-medida'
import { rankingMalucoMode } from './ranking-maluco'
import { stopMode } from './stop'
import { quemDaMenosMode } from './quem-da-menos'

export const modeRegistry: Record<string, GameMode> = {
  [wordHintMode.id]: wordHintMode,
  [hiddenNameMode.id]: hiddenNameMode,
  [top10DuvidoMode.id]: top10DuvidoMode,
  [whoKnowsYouMode.id]: whoKnowsYouMode,
  [whoAmIMode.id]: whoAmIMode,
  [quemSabeMaisMode.id]: quemSabeMaisMode,
  [amigoDaOncaMode.id]: amigoDaOncaMode,
  [pistasMode.id]: pistasMode,
  [conversaFiadaMode.id]: conversaFiadaMode,
  [naMedidaMode.id]: naMedidaMode,
  [rankingMalucoMode.id]: rankingMalucoMode,
  [stopMode.id]: stopMode,
  [quemDaMenosMode.id]: quemDaMenosMode,
}

export function getMode(id: string): GameMode {
  const mode = modeRegistry[id]
  if (!mode) throw new Error(`Modo não encontrado: ${id}`)
  return mode
}

export function listModes(): GameMode[] {
  return Object.values(modeRegistry)
}
