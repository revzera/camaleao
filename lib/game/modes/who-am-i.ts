import type { GameMode, RoleAssignment, SetupContext, SetupResult, OutcomeContext } from '../types'
import { drawCandidates } from '../content/library/who-am-i'

export const whoAmIMode: GameMode = {
  id: 'who-am-i',
  name: 'Quem Sou Eu?',
  description: 'Todo mundo vê seu personagem secreto — menos você.',
  minPlayers: 3,
  maxPlayers: 20,
  defaultImpostors: 0,

  configSchema: [
    {
      key: 'contentSource',
      label: 'Como distribuir os personagens',
      type: 'select',
      options: [
        { value: 'library', label: 'Sistema sugere + grupo vota' },
        { value: 'hostCustom', label: 'Jogadores escrevem uns pros outros' },
      ],
      defaultValue: 'library',
      required: true,
    },
  ],

  supportedWinRules: [],
  contentSources: ['library', 'hostCustom'],
  dealerMode: 'none',
  phases: ['setup', 'characterAssign', 'discussion', 'reveal'],

  setup(ctx: SetupContext): SetupResult {
    const assignments: RoleAssignment[] = ctx.players.map((p) => ({
      playerId: p.id,
      role: 'player',
      isDealer: false,
      secret: { character: null, image: null },
    }))

    if (ctx.contentSource === 'hostCustom') {
      // Ciclo único aleatório: cada jogador escreve o personagem do próximo
      // do ciclo embaralhado (nunca o de si mesmo). Ex.: B escreve pro A,
      // A escreve pro D, D escreve pro C, C escreve pro B.
      const shuffled = [...ctx.players].sort(() => Math.random() - 0.5).map((p) => p.id)
      const writerOf: Record<string, string> = {} // targetPlayerId -> writerPlayerId
      for (let i = 0; i < shuffled.length; i++) {
        const writer = shuffled[i]
        const target = shuffled[(i + 1) % shuffled.length]
        writerOf[target] = writer
      }
      return {
        assignments,
        meta: { assignMethod: 'write', writerOf },
      }
    }

    // library: fila aleatória de quem recebe personagem (assignQueue[0] é a
    // vez atual — vai sendo consumida da frente pra trás) + as 3 opções pro
    // primeiro da fila.
    const assignQueue = [...ctx.players].sort(() => Math.random() - 0.5).map((p) => p.id)
    const candidateOptions = drawCandidates(3)
    return {
      assignments,
      meta: {
        assignMethod: 'vote',
        assignQueue,
        candidateOptions,
        usedCharacters: candidateOptions.map((c) => c.name),
        pendingVotes: {},
      },
    }
  },

  resolveOutcome(_ctx: OutcomeContext) {
    return {
      winner: 'none',
      impostorIds: [],
      eliminatedId: null,
      reason: 'Quem Sou Eu não tem vencedor — só o final da brincadeira!',
    }
  },
}
