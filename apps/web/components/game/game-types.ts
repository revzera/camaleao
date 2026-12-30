import type { PistasState } from '@/lib/game/modes/pistas'
import type { FiadaState } from '@/lib/game/modes/conversa-fiada'
import type { MedidaState } from '@/lib/game/modes/na-medida'
import type { StopState } from '@/lib/game/modes/stop'
import type { LeilaoState } from '@/lib/game/modes/quem-da-menos'
import type { RankState } from '@/lib/game/modes/ranking-maluco'
import type { WhoAmIPublic } from '@/lib/game/modes/who-am-i'
import type { TvStatus } from '@/lib/game/tv-status'

export interface Player {
  id: string
  nick: string
  color: string
  face?: string | null
  isHost: boolean
  connected: boolean
}

export interface Clue {
  playerId: string
  nick: string
  text: string
  order: number
  /** Rodada (a partir de 0), calculada no servidor. */
  round?: number
}

export interface Top10Answer {
  playerId: string
  nick: string
  text: string
  order: number
  challenged: boolean
  valid: boolean | null
  /** Quem duvidou desta resposta. */
  challengedBy?: string | null
}

export interface GameState {
  id: string
  phase: string
  /** A sala já voltou pro lobby ou começou outra partida. */
  over?: boolean
  modeId: string
  turnOrder: string[]
  /** Posição atual em turnOrder. Não usar clues.length: sair da sala apaga dicas. */
  turnIndex?: number
  /** Passo atual da revelação: vai junto no "Revelar" pra um toque repetido não valer. */
  revealKey?: string
  /** Rodada de dicas atual, a partir de 0. */
  clueRound?: number
  currentTurnPlayerId: string | null
  top10Title: string | null
  /** 1 na primeira lista; sobe quando os 10 itens saem e vem outra. */
  top10ListNumber?: number
  currentClueQuestion: string | null
  clueRoundQuestions: string[] | null
  clues: Clue[]
  voteCount: number
  votedPlayerIds: string[]
  eligibleVoters: number
  votingExpiresAt: number | null
  /** 0 na primeira votação; sobe quando um empate reabre. */
  votingRound?: number
  turnExpiresAt: number | null
  /** Última chance: quem pode palpitar e até quando. */
  guesserId?: string | null
  guessExpiresAt?: number | null
  answerTimeSec: number | null
  /** Timestamp do servidor no momento da resposta (só em `/api/games/[id]`,
   * usado pra corrigir votingExpiresAt/turnExpiresAt contra o relógio do
   * dispositivo — ver `refetch` em game-screen.tsx). Ausente no estado inicial
   * (SSR) e em mocks de teste; nesses casos não há ajuste a fazer. */
  serverNow?: number
  /** De quando é esta foto da partida: a mais nova vence. */
  asOf?: number
  livesByPlayer: Record<string, number> | null
  pendingAnswer: { playerId: string; text: string } | null
  answers: Top10Answer[]
  result: {
    winner: string
    impostorIds: string[]
    eliminatedId: string | null
    reason: string
    winnerPlayerIds?: string[]
    revealSecrets?: {
      civilian?: Record<string, unknown>
      impostor?: Record<string, unknown>
    }
    top10Reveal?: {
      title: string
      finishedTitles?: string[]
      valueLabel: string | null
      targets: { rank: number; id: string; names: string[]; value: string | null }[]
      log: {
        playerId: string
        nick: string
        text: string
        matchedItem: string | null
        valid: boolean
        challengedBy: string | null
        order: number
      }[]
    }
    winnerTeamId?: string | null
    teamScores?: Record<string, number>
    voteLog?: { voterId: string; targetId: string }[]
    oncaAwards?: OncaAward[]
    oncaCards?: Pick<OncaRound, 'text' | 'theme' | 'shares'>[]
    // who-am-i
    characters?: { playerId: string; nick: string; color: string; character: string | null; image: string | null; note: string; solved?: boolean; solvedOrder?: number | null; points?: number }[]
  } | null
  players: Player[]
  /** Situação da TV da sala; null quando a sala não tem TV. */
  tv?: TvStatus
  // who-knows-you
  teams: Record<string, { playerId: string; nick: string; color: string }[]> | null
  teamNames: Record<string, string> | null
  teamScores: Record<string, number> | null
  currentRound: number | null
  roundCount: number | null
  currentQuestion: { id: string; type: string; text: string; targetByTeam: Record<string, string> | null } | null
  answeredPlayerIds: string[]
  revealOrder: string[] | null
  revealStep: number
  currentRoundResult: {
    questionId: string
    type: string
    text: string
    teamResults: { teamId: string; questionText: string; matchCount: number | null; matchedIds?: string[]; pointsAwarded: number | null; playerAnswers: { playerId: string; nick: string; value: string }[] | null }[]
  } | null
  roundHistory: {
    questionId: string
    type: string
    text: string
    teamResults: { teamId: string; questionText: string; matchCount: number | null; pointsAwarded: number | null; playerAnswers: { playerId: string; nick: string; value: string }[] | null }[]
  }[] | null
  departedPlayerIds: string[]
  // quem-sabe-mais — opcionais porque a maioria das partidas (outros modos)
  // nunca preenche esses campos; getPublicGameState só os popula de verdade
  // pra jogos do modo quem-sabe-mais.
  currentQuestionText?: string | null
  currentQuestionUnit?: string | null
  qsmRoundCount?: number | null
  qsmCurrentRoundIndex?: number | null
  qsmPlayerCoins?: Record<string, number> | null
  qsmAnsweredPlayerIds?: string[] | null
  qsmBettedPlayerIds?: string[] | null
  qsmRevealOrder?: string[] | null
  qsmRevealStep?: number | null
  qsmCurrentRoundGuesses?: Record<string, number> | null
  qsmCurrentRoundResult?: {
    questionId: string
    questionText: string
    unit?: string
    playerResults: { playerId: string; guess: number | null; qualified: boolean | null; place: number | null; coins: number | null }[]
    answer: number | null
    bets: { bettorId: string; targetPlayerId: string; amount: number; correct: boolean }[] | null
  } | null
  qsmRoundHistory?: unknown[] | null
  qsmScoringMode?: string | null
  // amigo-da-onca (ausente nos outros modos)
  onca?: OncaState | null
  // who-am-i (ausente nos outros modos)
  whoAmI?: WhoAmIPublic | null
  // pistas (ausente nos outros modos)
  pistas?: PistasState | null
  // conversa-fiada (ausente nos outros modos)
  fiada?: FiadaState | null
  // na-medida (ausente nos outros modos)
  medida?: MedidaState | null
  // ranking-maluco (ausente nos outros modos)
  rank?: RankState | null
  // stop (ausente nos outros modos)
  stop?: StopState | null
  // quem-da-menos (ausente nos outros modos)
  leilao?: LeilaoState | null
}

export interface OncaRound {
  cardId: string
  text: string
  theme: string
  /** Quem votou em quem na primeira votação da carta. */
  votes: Record<string, string>
  /** Só quando houve revota: os votos dela. Vazio se ninguém votou de novo. */
  revote?: Record<string, string>
  /** Meias cartas: 2 = inteira, 1 = meia. */
  shares: Record<string, number>
}

export interface OncaAward {
  id: 'narcisista' | 'perseguidor' | 'maria' | 'do-contra' | 'santinho' | 'indeciso'
  playerIds: string[]
  count: number
  targetId?: string
}

export interface OncaState {
  goal: number
  /** Meias cartas por jogador. */
  scores: Record<string, number>
  activePlayerIds: string[]
  roundNumber: number
  /** Identifica a votação aberta; muda a cada carta e na revota. */
  ballot: string
  readerId: string | null
  /** null enquanto o leitor ainda não liberou. */
  card: { text: string; theme: string } | null
  votedPlayerIds: string[]
  revoteCandidates: string[] | null
  lastRound: OncaRound | null
  hasWinner: boolean
}

export interface QsmRoundHistoryEntry {
  questionId: string
  questionText: string
  answer: number
  unit?: string
  playerResults: { playerId: string; guess: number | null; qualified: boolean; place: number | null; coins: number }[]
  bets?: { bettorId: string; targetPlayerId: string; amount: number; correct: boolean }[]
}

export interface MyAssignment {
  role: 'civilian' | 'impostor'
  isDealer: boolean
  secret: Record<string, unknown>
}
