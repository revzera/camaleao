'use client'

import type { GameState, Player, Clue, OncaState, QsmRoundHistoryEntry } from '@/components/game/game-types'
import { WhoAmIRevealView } from '@/components/game/who-am-i-panel'
import { Top10RevealView } from '@/components/game/modes/top10-duvido/reveal-view'
import { WhoKnowsYouRevealView } from '@/components/game/modes/who-knows-you/reveal-view'
import { QuemSabeMaisRevealView } from '@/components/game/modes/quem-sabe-mais/reveal-view'
import { OncaRevealView } from '@/components/game/modes/amigo-da-onca/reveal-view'
import { PistasRevealView } from '@/components/game/modes/pistas/reveal-view'
import { FiadaRevealView } from '@/components/game/modes/conversa-fiada/reveal-view'
import { MedidaRevealView } from '@/components/game/modes/na-medida/reveal-view'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { ImpostorRevealView } from '@/components/game/shared/impostor-reveal-view'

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
