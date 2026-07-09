'use client'

import type { GameState, Player, Clue } from '@/components/game/game-types'
import { WhoAmIRevealView } from '@/components/game/who-am-i-panel'
import { Top10RevealView } from '@/components/game/modes/top10-duvido/reveal-view'
import { WhoKnowsYouRevealView } from '@/components/game/modes/who-knows-you/reveal-view'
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
}) {
  if (props.modeId === 'who-am-i') {
    return (
      <WhoAmIRevealView
        characters={props.result.characters ?? []}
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
      />
    )
  }
  return <ImpostorRevealView {...props} />
}
