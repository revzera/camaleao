import type { GameMode } from '../types'
import { wordHintMode } from './word-hint'
import { hiddenNameMode } from './hidden-name'

export const modeRegistry: Record<string, GameMode> = {
  [wordHintMode.id]: wordHintMode,
  [hiddenNameMode.id]: hiddenNameMode,
}

export function getMode(id: string): GameMode {
  const mode = modeRegistry[id]
  if (!mode) throw new Error(`Modo não encontrado: ${id}`)
  return mode
}

export function listModes(): GameMode[] {
  return Object.values(modeRegistry)
}
