import type { PistasState } from '@/lib/game/modes/pistas'

/** Quem está com gelo no nome: do momento em que congelam até poder chutar de
 *  novo. Sem React, porque a TV simples monta a página no servidor. */
export function frozenNow(pistas: Pick<PistasState, 'frozenIds' | 'freezeNextIds'>, phase: string): string[] {
  const missing = phase === 'clueGuessing' || phase === 'clueMarked' || phase === 'clueContest'
  return [...new Set([...pistas.freezeNextIds, ...(missing ? pistas.frozenIds : [])])]
}
