import type { GameState } from '@/components/game/game-types'

// O celular espera por estes tempos (TvHold), então eles não podem sair daqui.

/** Folga depois do último passo: a TV simples só pergunta a cada 2,5s. */
const LAST_LOOK_MS = 2600
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

/** Bronexão, um time: as cartas fechadas, cada resposta virando, a batida e os
 *  pontos subindo no placar. Com `n` respostas são n + 2 passos. */
export function teamRevealSteps(answers: number): number[] {
  if (answers === 0) return [900, 900]
  return [900, ...Array(answers - 1).fill(Math.min(1000, 6500 / answers)), 1100, 1200]
}
export function teamRevealMs(game: Pick<GameState, 'revealOrder' | 'revealStep' | 'currentRoundResult'>): number {
  const teamId = game.revealOrder?.[game.revealStep - 1]
  const team = game.currentRoundResult?.teamResults.find((t) => t.teamId === teamId)
  return team ? sum(teamRevealSteps(team.playerAnswers?.length ?? 0).slice(0, -1)) + LAST_LOOK_MS : 0
}

/** Suspense antes do time campeão. */
export const TEAMS_END_STEPS = [2200]
export const TEAMS_END_MS = sum(TEAMS_END_STEPS) + LAST_LOOK_MS

/** Quem Sou Eu?, no fim: vira a carta de quem não descobriu, uma por uma, e
 *  depois anuncia quem descobriu primeiro. */
export function characterEndSteps(hidden: number): number[] {
  if (hidden === 0) return [2200]
  return [1700, ...Array(hidden - 1).fill(Math.min(1500, 11_000 / hidden)), 1800]
}
export const characterEndMs = (characters: { solved?: boolean }[]) =>
  sum(characterEndSteps(characters.filter((c) => !c.solved).length)) + LAST_LOOK_MS
