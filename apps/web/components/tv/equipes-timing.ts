import type { GameState } from '@/components/game/game-types'

// O celular espera por estes tempos (TvHold), então eles não podem sair daqui.

/** Folga depois do último passo: a TV simples só pergunta a cada 2,5s. */
const LAST_LOOK_MS = 2600
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

/** Bronexão, um time: as cartas fechadas, cada resposta virando, a batida e os
 *  pontos subindo no placar. Com `n` respostas são n + 2 passos. Quanto mais
 *  times, mais rápido, pra rodada toda caber em um minuto. */
export function teamRevealSteps(answers: number, teams: number): number[] {
  const steps = answers === 0 ? [900, 900] : [900, ...Array(answers - 1).fill(Math.min(1000, 6500 / answers)), 1100, 1200]
  const speed = Math.min(1, Math.max(700, teamBudget(teams) - LAST_LOOK_MS) / sum(steps.slice(0, -1)))
  return steps.map((ms) => Math.round(ms * speed))
}

const ROUND_MS = 60_000
/** O toque do host entre um time e outro. */
const TAP_MS = 400
const teamBudget = (teams: number) => ROUND_MS / Math.max(1, teams) - TAP_MS

export function teamRevealMs(game: Pick<GameState, 'revealOrder' | 'revealStep' | 'currentRoundResult'>): number {
  const teamId = game.revealOrder?.[game.revealStep - 1]
  const team = game.currentRoundResult?.teamResults.find((t) => t.teamId === teamId)
  if (!team) return 0
  const teams = game.currentRoundResult?.teamResults.length ?? 1
  const told = sum(teamRevealSteps(team.playerAnswers?.length ?? 0, teams).slice(0, -1))
  return Math.min(told + LAST_LOOK_MS, Math.max(told, teamBudget(teams)))
}

/** O pódio sobe do terceiro pro primeiro, com suspense antes do campeão. */
export const TEAMS_END_STEPS = [800, 1100, 2200]
export const TEAMS_END_MS = sum(TEAMS_END_STEPS) + LAST_LOOK_MS

/** Quem Sou Eu?, no fim: vira a carta de quem não descobriu, uma por uma, e
 *  depois anuncia quem descobriu primeiro. */
export function characterEndSteps(hidden: number): number[] {
  if (hidden === 0) return [2200]
  return [1700, ...Array(hidden - 1).fill(Math.min(1500, 11_000 / hidden)), 1800]
}
export const characterEndMs = (characters: { solved?: boolean }[]) =>
  sum(characterEndSteps(characters.filter((c) => !c.solved).length)) + LAST_LOOK_MS
