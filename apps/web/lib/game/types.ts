import type { Prisma } from '@/lib/db/generated/client'
import type { DrawMemory } from './content/draw'

export type Role = 'civilian' | 'impostor' | 'player'

export type ContentSourceType = 'library' | 'hostCustom' | 'systemPrompts'

export type DealerMode = 'host' | 'system' | 'none'

export type Phase =
  | 'lobby'
  | 'setup'
  | 'clueGiving'
  | 'characterAssign'
  | 'teamAssign'
  | 'discussion'
  | 'voting'
  | 'impostorGuess'
  | 'answering'
  | 'teamAnswering'
  | 'roundReveal'
  | 'betting'
  | 'cardVoting'
  | 'cluePicking'
  | 'clueGuessing'
  | 'clueMarked'
  | 'clueContest'
  | 'clueBoard'
  | 'medidaClue'
  | 'medidaGuess'
  | 'rankWrite'
  | 'rankOrder'
  | 'stopReady'
  | 'stopWrite'
  | 'stopCollect'
  | 'stopCheck'
  | 'leilaoTeams'
  | 'leilaoBid'
  | 'leilaoClue'
  | 'reveal'

export type WinRuleId =
  | 'IMPOSTOR_VOTED_LOSES'
  | 'IMPOSTOR_VOTED_BUT_GUESSES_WINS'
  | 'IMPOSTOR_NOT_VOTED_WINS'
  | 'TIE_NO_ELIMINATION'
  | 'TIE_REVOTE'

export interface ModeConfigField {
  key: string
  label: string
  type: 'text' | 'number' | 'select' | 'toggle'
  options?: { value: string; label: string }[]
  defaultValue?: unknown
  required?: boolean
}

export interface SetupContext {
  players: { id: string; isHost: boolean; /** Personagem do avatar. */ face?: string }[]
  config: Record<string, unknown>
  contentSource: ContentSourceType
  /** 'local' (presencial) ou 'online'. */
  sessionMode?: string
  /**
   * Config persistida da SALA (Room.config — sobrevive entre partidas, ao
   * contrário de `config` acima, que é só o que foi escolhido pra ESTA
   * partida). Uso principal: um modo guardar memória entre partidas na
   * mesma sala (ex.: quais perguntas já saíram, pra não repetir logo de
   * cara). Somente leitura — ver `SetupResult.roomConfigPatch` pra escrever.
   */
  roomConfig: Record<string, unknown>
  /** O que o app e as pessoas desta sala já viram deste modo. Repassar pra `drawContent`. */
  memory: DrawMemory
}

/** Um item da biblioteca que está à mostra. */
export interface ShownContent {
  id: string
  /** Quem NÃO está vendo (ex.: o dono do personagem no Quem Sou Eu?). */
  hiddenFrom?: string
}

export interface RoleAssignment {
  playerId: string
  role: Role
  isDealer: boolean
  secret: Record<string, unknown>
}

/**
 * Resultado de setup() para modos que precisam guardar uma verdade única
 * server-side que NUNCA deve ir ao secret de nenhum jogador (ex.: a lista
 * completa do top10-duvido). `meta` é mesclado no configSnap do jogo — nunca é
 * enviado ao cliente inteiro, só campos específicos que o engine escolher expor.
 */
export interface SetupResult {
  assignments: RoleAssignment[]
  meta?: Record<string, unknown>
  /**
   * Patch aplicado (merge raso) no `Room.config` persistido, logo após o
   * setup — diferente de `meta`, que vira `Game.configSnap` (morre com a
   * partida). Uso: memória entre partidas na mesma sala. Ver `SetupContext.roomConfig`.
   */
  roomConfigPatch?: Record<string, unknown>
  /** Fase inicial, quando depende da config. Sem isto, vale a primeira de `phases`. */
  firstPhase?: Phase
}

export interface OutcomeContext {
  assignments: RoleAssignment[]
  votes: { voterId: string; targetId: string }[]
  impostorGuess?: string
  winRuleId: WinRuleId
  config: Record<string, unknown>
  /** Só preenchido em modos com fase 'answering' (ex.: top10-duvido). */
  answers?: { playerId: string; text: string; matchedItem: string | null; valid: boolean; challengedBy: string | null; order: number }[]
}

export interface GameResult {
  /** 'players'/'draw' são usados por modos sem impostor (ex.: top10-duvido). 'team'/'draw' são usados por modos em times (ex.: who-knows-you). 'none' é pra modos sem vencedor/perdedor (ex.: who-am-i). */
  winner: 'civilian' | 'impostor' | 'players' | 'team' | 'draw' | 'none'
  impostorIds: string[]
  eliminatedId: string | null
  reason: string
  /** Vencedor(es) em modos sem impostor — winner: 'players' | 'draw'. */
  winnerPlayerIds?: string[]
  /** Time vencedor em modos por time — winner: 'team' | 'draw' (null = empate). */
  winnerTeamId?: string | null
  /** Placar final por time — winner: 'team' | 'draw'. */
  teamScores?: Record<string, number>
  /** Quem votou em quem na votação final — só populado em modos com fase 'voting'. */
  voteLog?: { voterId: string; targetId: string }[]
}

/**
 * Helpers injetados pelo engine em toda chamada de `actions`/`onPlayerLeft` —
 * é o único jeito de um modo mexer no estado da partida (configSnap,
 * Assignment, encerramento). Nenhum arquivo de modo importa `prisma`
 * diretamente pra essas operações genéricas (ver ADR-004): quem toca o banco
 * pra isso é sempre o engine, por trás desses helpers. Cada modo ainda pode
 * ter suas próprias tabelas dedicadas (ex.: Answer, só do top10-duvido) —
 * nesse caso o arquivo do modo acessa `prisma` direto, mas só pra tabelas
 * que só ele usa, o que não reintroduz o acoplamento que o ADR resolve.
 */
export interface ModeRuntimeHelpers {
  /** Cliente da transação que segura a trava da partida. Modos que têm tabela
   *  própria (Answer, PlayerNote) usam este, NUNCA o `prisma` global: outra
   *  conexão esperaria a trava que esta transação segura. */
  db: Prisma.TransactionClient
  /** Snapshot do configSnap no momento da chamada (já parseado, congelado —
   *  não reflete updateSnap() feito na mesma chamada). */
  snap: Record<string, unknown>
  /** Mescla o patch no configSnap atual e persiste. */
  updateSnap(patch: Record<string, unknown>): Promise<void>
  /** Mescla o patch no Room.config: memória entre partidas da mesma sala, pra
   *  quando o modo só sabe o que usou no meio da partida. */
  updateRoomConfig(patch: Record<string, unknown>): Promise<void>
  /** O que a sala já viu deste modo, pra sortear no meio da partida (uma consulta). */
  drawMemory(): Promise<DrawMemory>
  /** Muda a fase da partida. Junto com updateSnap, roda dentro da mesma
   *  transação/lock do dispatch (quando o modo usa um dispatcher
   *  transacional) — nunca chamar `prisma.game.update` direto pra isso. */
  updatePhase(phase: string): Promise<void>
  /** Busca o Assignment de um jogador nesta partida, ou null. */
  findAssignment(playerId: string): Promise<RoleAssignment | null>
  /** Lista todos os Assignments desta partida. */
  listAssignments(): Promise<RoleAssignment[]>
  /** Atualiza o `secret` do Assignment de um jogador nesta partida. Igual a
   *  `updatePhase`, roda no mesmo client transacional do dispatch — nunca
   *  chamar `prisma.assignment.update` direto pra isso (deadlock/exaustão de
   *  conexão contra o lock do dispatch, ver dispatchWhoAmI no engine). */
  updateAssignmentSecret(playerId: string, secret: Record<string, unknown>): Promise<void>
  /**
   * Encerra a partida: roda resolveOutcome() do próprio modo (usando o
   * `config`, `votes`/`answers` passados), grava fase 'reveal' + result
   * (mesclado com `extra`, ex.: log de revelação específico do modo) +
   * endedAt. Retorna o GameResult resolvido.
   */
  finalizeReveal(input?: {
    votes?: OutcomeContext['votes']
    answers?: OutcomeContext['answers']
    impostorGuess?: string
    extra?: Record<string, unknown>
  }): Promise<GameResult>
}

export interface ModeActionContext extends ModeRuntimeHelpers {
  gameId: string
  playerId: string
  phase: string
  /** Args já validados via Zod na rota — cada action sabe o shape que espera. */
  args: Record<string, unknown>
}

export interface ModePlayerLeftContext extends ModeRuntimeHelpers {
  gameId: string
  departedPlayerId: string
  phase: string
}

export interface ModePublicStateContext {
  snap: Record<string, unknown>
  phase: string
  hostPlayerId: string | null
}

export interface GameMode {
  id: string
  name: string
  description: string
  minPlayers: number
  maxPlayers: number
  defaultImpostors: number
  configSchema: ModeConfigField[]
  supportedWinRules: WinRuleId[]
  contentSources: ContentSourceType[]
  dealerMode: DealerMode
  phases: Phase[]
  /** Gira a ordem de turnos a cada rodada (rodada N começa pelo jogador no índice N), em vez de repetir a mesma ordem. */
  rotateTurnOrderPerRound?: boolean
  setup(ctx: SetupContext): RoleAssignment[] | SetupResult
  resolveOutcome(ctx: OutcomeContext): GameResult
  /**
   * Ações nomeadas específicas do modo (ex.: submitAnswer, submitChallenge).
   * O engine despacha aqui em vez de ter a lógica de cada modo dentro de si
   * mesmo — ver ADR-004. Nunca editar o engine pra adicionar uma ação nova:
   * só adicionar aqui, no arquivo do próprio modo.
   */
  actions?: Record<string, (ctx: ModeActionContext) => Promise<unknown>>
  /**
   * Reconcilia o estado deste modo quando um jogador sai no meio da
   * partida. Só é chamado quando a fase atual pertence a este modo (fases
   * genéricas como clueGiving/impostorGuess continuam tratadas no engine).
   */
  onPlayerLeft?: (ctx: ModePlayerLeftContext) => Promise<void>
  /**
   * Campos deste modo no estado público da partida. Vai pra TODOS os jogadores
   * a cada poll: nunca devolver segredo daqui (ver §5).
   */
  publicState?: (ctx: ModePublicStateContext) => Record<string, unknown>
  /**
   * Conteúdo da biblioteca que as pessoas estão vendo neste estado. O engine
   * compara antes e depois de cada jogada e anota só o que apareceu de novo:
   * item sorteado cuja rodada não aconteceu nunca conta como visto.
   */
  shownContent?: (ctx: { snap: Record<string, unknown>; phase: string }) => ShownContent[]
}
