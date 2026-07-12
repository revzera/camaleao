import type { OutcomeContext, GameResult, WinRuleId } from '../types'

type WinRuleFn = (ctx: OutcomeContext) => GameResult

export function topVoted(votes: OutcomeContext['votes']): string | null {
  const counts: Record<string, number> = {}
  for (const v of votes) counts[v.targetId] = (counts[v.targetId] ?? 0) + 1
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
  if (sorted.length === 0) return null
  if (sorted.length > 1 && sorted[0][1] === sorted[1][1]) return null // empate
  return sorted[0][0]
}

const rules: Record<WinRuleId, WinRuleFn> = {
  IMPOSTOR_VOTED_LOSES: (ctx) => {
    const impostorIds = ctx.assignments.filter((a) => a.role === 'impostor').map((a) => a.playerId)
    const eliminated = topVoted(ctx.votes)
    const impostorCaught = eliminated !== null && impostorIds.includes(eliminated)
    return {
      winner: impostorCaught ? 'civilian' : 'impostor',
      impostorIds,
      eliminatedId: eliminated,
      reason: impostorCaught ? 'Impostor foi eliminado' : 'Impostor não foi eliminado',
    }
  },

  IMPOSTOR_VOTED_BUT_GUESSES_WINS: (ctx) => {
    const impostorIds = ctx.assignments.filter((a) => a.role === 'impostor').map((a) => a.playerId)
    const eliminated = topVoted(ctx.votes)
    const impostorCaught = eliminated !== null && impostorIds.includes(eliminated)
    if (impostorCaught && ctx.impostorGuess) {
      const correctGuess = ctx.config['correctGuess'] === ctx.impostorGuess.toLowerCase().trim()
      return {
        winner: correctGuess ? 'impostor' : 'civilian',
        impostorIds,
        eliminatedId: eliminated,
        reason: correctGuess ? 'Impostor acertou o palpite' : 'Impostor errou o palpite',
      }
    }
    return {
      winner: impostorCaught ? 'civilian' : 'impostor',
      impostorIds,
      eliminatedId: eliminated,
      reason: impostorCaught ? 'Impostor foi eliminado' : 'Impostor passou batido',
    }
  },

  IMPOSTOR_NOT_VOTED_WINS: (ctx) => {
    const impostorIds = ctx.assignments.filter((a) => a.role === 'impostor').map((a) => a.playerId)
    const eliminated = topVoted(ctx.votes)
    const impostorCaught = eliminated !== null && impostorIds.includes(eliminated)
    return {
      winner: impostorCaught ? 'civilian' : 'impostor',
      impostorIds,
      eliminatedId: eliminated,
      reason: impostorCaught ? 'Impostor foi pego' : 'Impostor passou batido — venceu!',
    }
  },

  TIE_NO_ELIMINATION: (ctx) => {
    const impostorIds = ctx.assignments.filter((a) => a.role === 'impostor').map((a) => a.playerId)
    const eliminated = topVoted(ctx.votes)
    if (eliminated === null) {
      return {
        winner: 'impostor',
        impostorIds,
        eliminatedId: null,
        reason: 'Empate — ninguém eliminado, impostor vence',
      }
    }
    const impostorCaught = impostorIds.includes(eliminated)
    return {
      winner: impostorCaught ? 'civilian' : 'impostor',
      impostorIds,
      eliminatedId: eliminated,
      reason: impostorCaught ? 'Impostor eliminado' : 'Civil eliminado',
    }
  },

  TIE_REVOTE: (ctx) => {
    // O revoto em si (repetir a votação até MAX_REVOTES vezes enquanto
    // persistir empate) é responsabilidade do engine, não desta função — ela
    // só é chamada depois que o engine já decidiu não reabrir de novo, seja
    // porque a votação NÃO empatou desta vez (resolve pelos votos reais,
    // igual a TIE_NO_ELIMINATION) ou porque o teto de revotos estourou e o
    // empate persistiu (mesmo desfecho padrão: ninguém eliminado, impostor
    // vence).
    const impostorIds = ctx.assignments.filter((a) => a.role === 'impostor').map((a) => a.playerId)
    const eliminated = topVoted(ctx.votes)
    if (eliminated === null) {
      return {
        winner: 'impostor',
        impostorIds,
        eliminatedId: null,
        reason: 'Empate após revoto — impostor vence',
      }
    }
    const impostorCaught = impostorIds.includes(eliminated)
    return {
      winner: impostorCaught ? 'civilian' : 'impostor',
      impostorIds,
      eliminatedId: eliminated,
      reason: impostorCaught ? 'Impostor eliminado' : 'Civil eliminado',
    }
  },
}

export function resolveWinRule(ctx: OutcomeContext): GameResult {
  const rule = rules[ctx.winRuleId]
  if (!rule) throw new Error(`Regra de vitória não encontrada: ${ctx.winRuleId}`)
  return rule(ctx)
}
