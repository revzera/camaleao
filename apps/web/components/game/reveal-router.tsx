'use client'

import type { GameState, Player, Clue, OncaState, QsmRoundHistoryEntry } from '@/components/game/game-types'
import {
  WhoAmIRevealView, Top10RevealView, WhoKnowsYouRevealView, QuemSabeMaisRevealView, OncaRevealView, PistasRevealView, FiadaRevealView, MedidaRevealView, RankRevealView, StopRevealView, LeilaoRevealView, ImpostorRevealView,
} from '@/components/game/mode-screens'
import type { GameSound } from '@/lib/hooks/use-game-sounds'

export function PhaseReveal(props: {
  result: NonNullable<GameState['result']>
  players: Player[]
  clues: Clue[]
  modeId: string
  teams: GameState['teams']
  teamNames: GameState['teamNames']
  roundHistory: GameState['roundHistory']
  turnOrder: string[]
  clueRoundQuestions: string[] | null
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  qsmPlayerCoins?: Record<string, number> | null
  qsmRoundHistory?: unknown[] | null
  qsmScoringMode?: string | null
  onca?: OncaState | null
  pistas?: GameState['pistas']
  fiada?: GameState['fiada']
  medida?: GameState['medida']
  rank?: GameState['rank']
  stop?: GameState['stop']
  leilao?: GameState['leilao']
  onSound?: (sound: GameSound) => void
  /** A TV já fez a revelação. */
  settled?: boolean
  /** O resultado chegou com a tela aberta. */
  fresh?: boolean
  guesserId?: string | null
}) {
  const hostNick = props.players.find((p) => p.isHost)?.nick
  if (props.modeId === 'who-am-i') {
    return (
      <WhoAmIRevealView
        characters={props.result.characters ?? []}
        fresh={props.fresh && !props.settled}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
      />
    )
  }
  if (props.modeId === 'top10-duvido') {
    return (
      <Top10RevealView
        result={props.result}
        players={props.players}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'who-knows-you') {
    return (
      <WhoKnowsYouRevealView
        result={props.result}
        teams={props.teams}
        teamNames={props.teamNames}
        roundHistory={props.roundHistory}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'quem-sabe-mais') {
    return (
      <QuemSabeMaisRevealView
        result={props.result}
        players={props.players}
        qsmPlayerCoins={props.qsmPlayerCoins ?? null}
        qsmRoundHistory={(props.qsmRoundHistory as QsmRoundHistoryEntry[] | null | undefined) ?? null}
        qsmScoringMode={props.qsmScoringMode ?? 'coins'}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'amigo-da-onca') {
    return (
      <OncaRevealView
        result={props.result}
        players={props.players}
        onca={props.onca ?? null}
        settled={props.settled}
        onSound={props.onSound}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'pistas') {
    return (
      <PistasRevealView
        result={props.result}
        players={props.players}
        pistas={props.pistas ?? null}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'conversa-fiada') {
    return (
      <FiadaRevealView
        result={props.result}
        players={props.players}
        fiada={props.fiada ?? null}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'quem-da-menos') {
    return (
      <LeilaoRevealView
        result={props.result}
        players={props.players}
        leilao={props.leilao ?? null}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'stop') {
    return (
      <StopRevealView
        result={props.result}
        players={props.players}
        stop={props.stop ?? null}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'ranking-maluco') {
    return (
      <RankRevealView
        result={props.result}
        players={props.players}
        rank={props.rank ?? null}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  if (props.modeId === 'na-medida') {
    return (
      <MedidaRevealView
        result={props.result}
        players={props.players}
        medida={props.medida ?? null}
        currentPlayerId={props.currentPlayerId}
        isHost={props.isHost}
        onReset={props.onReset}
        loading={props.loading}
        hostNick={hostNick}
      />
    )
  }
  return <ImpostorRevealView {...props} hostNick={hostNick} />
}
