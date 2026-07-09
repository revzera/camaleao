import type { GameMode } from '../types'
import { wordHintMode } from './word-hint'
import { hiddenNameMode } from './hidden-name'
import { top10DuvidoMode } from './top10-duvido'
import { whoKnowsYouMode } from './who-knows-you'
import { whoAmIMode } from './who-am-i'

export const modeRegistry: Record<string, GameMode> = {
  [wordHintMode.id]: wordHintMode,
  [hiddenNameMode.id]: hiddenNameMode,
  [top10DuvidoMode.id]: top10DuvidoMode,
  [whoKnowsYouMode.id]: whoKnowsYouMode,
  [whoAmIMode.id]: whoAmIMode,
}

export function getMode(id: string): GameMode {
  const mode = modeRegistry[id]
  if (!mode) throw new Error(`Modo não encontrado: ${id}`)
  return mode
}

export function listModes(): GameMode[] {
  return Object.values(modeRegistry)
}
