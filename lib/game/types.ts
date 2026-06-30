export type Role = 'civilian' | 'impostor'

export type ContentSourceType = 'library' | 'hostCustom' | 'systemPrompts'

export type DealerMode = 'host' | 'system' | 'none'

export type Phase =
  | 'lobby'
  | 'setup'
  | 'clueGiving'
  | 'discussion'
  | 'voting'
  | 'impostorGuess'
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
  players: { id: string; isHost: boolean }[]
  config: Record<string, unknown>
  contentSource: ContentSourceType
}

export interface RoleAssignment {
  playerId: string
  role: Role
  isDealer: boolean
  secret: Record<string, unknown>
}

export interface OutcomeContext {
  assignments: RoleAssignment[]
  votes: { voterId: string; targetId: string }[]
  impostorGuess?: string
  winRuleId: WinRuleId
  config: Record<string, unknown>
}

export interface GameResult {
  winner: 'civilian' | 'impostor'
  impostorIds: string[]
  eliminatedId: string | null
  reason: string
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
  setup(ctx: SetupContext): RoleAssignment[]
  resolveOutcome(ctx: OutcomeContext): GameResult
}
