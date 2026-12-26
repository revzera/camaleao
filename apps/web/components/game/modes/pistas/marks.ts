import type { PistasState } from '@/lib/game/modes/pistas'

// Quem carrega o efeito de uma carta agora, só com o estado público. O gelo está em ice.ts.

/** Ainda tem o chute a mais: some quando a pessoa gasta, passa ou a pista fecha. */
export function extraNow(pistas: Pick<PistasState, 'guessesLeft' | 'usedPowerIds' | 'powerLog'>, phase: string): string[] {
  if (phase !== 'clueGuessing' && phase !== 'clueMarked') return []
  // Quem já tinha chutado volta a ter um só, e é justamente o extra.
  const last = (id: string) => pistas.powerLog.findLast((p) => p.playerId === id)?.power
  return Object.entries(pistas.guessesLeft)
    .filter(([id, left]) => left > 1 || (left > 0 && pistas.usedPowerIds.includes(id) && last(id) === 'extra')).map(([id]) => id)
}

/** Vale até a carta acabar. No tabuleiro só fica com quem acertou e vai andar em dobro. */
export function doubledNow(pistas: Pick<PistasState, 'doubledIds' | 'outcome'>, phase: string): string[] {
  if (phase !== 'clueBoard' && phase !== 'reveal') return pistas.doubledIds
  const { outcome } = pistas
  return phase === 'clueBoard' && outcome?.doubled && outcome.winnerId ? [outcome.winnerId] : []
}

/** Quem acertou com o Dobro e quantas casas anda no total. */
export const doubledWalk = (outcome: PistasState['outcome']) =>
  (outcome?.doubled && outcome.winnerId ? { id: outcome.winnerId, points: outcome.points } : null)
