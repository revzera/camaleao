'use client'

import { useCallback, useEffect } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import type { Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { pistasBoardMs } from '@/components/game/tv-timing'
import { TvHold } from '@/components/game/tv-watch'
import type { PistasState } from '@/lib/game/modes/pistas'
import { PistasBoardScene } from './board-scene'
import { doubledWalk } from './marks'
import { PawnButton } from './pawn-picker'
import type { SendMove } from './phase-table'

const houses = (n: number) => `${n} ${n === 1 ? 'casa' : 'casas'}`

export function PhasePistasBoard({ pistas, players, meId, isHost, loading, onMove, onSound, onTv = false }: {
  pistas: PistasState
  players: Player[]
  meId: string
  isHost: boolean
  loading: boolean
  onMove: SendMove
  onSound: (sound: GameSound) => void
  onTv?: boolean
}) {
  const outcome = pistas.outcome!
  const nick = (id: string | null) => (id === meId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Alguém')
  const scored = !!outcome.winnerId
  useEffect(() => { onSound(scored ? 'leva' : 'rasgou') }, [scored, onSound])
  const hop = useCallback(() => onSound('tique'), [onSound])
  const double = useCallback(() => onSound('premio'), [onSound])

  return (
    <TvHold on={onTv} ms={pistasBoardMs(pistas)}>
    <div className="phase pis-phase pis-phase--board">
      <div className="pis-outcome">
        <small>A resposta era</small>
        <h2>{outcome.answer}</h2>
        <p>
          {outcome.winnerId
            ? <><b>{nick(outcome.winnerId)}</b> acertou com {outcome.opened} {outcome.opened === 1 ? 'pista' : 'pistas'} e anda <b>{houses(outcome.points)}</b>{outcome.doubled ? ', em dobro' : ''}.</>
            : outcome.contestLostBy ? <>{outcome.contestLostBy === meId ? 'O seu chute' : <>O chute de <b>{nick(outcome.contestLostBy)}</b></>} não valeu. Ninguém anda.</> : 'Ninguém acertou.'}
          {outcome.mediatorId && <> <b>{nick(outcome.mediatorId)}</b>, na mediação, anda <b>{houses(outcome.mediatorPoints)}</b>.</>}
        </p>
      </div>
      <PistasBoardScene
        goal={pistas.goal} scores={pistas.scores} before={onTv ? undefined : outcome.before} doubled={doubledWalk(outcome)} onDouble={double} pawns={pistas.pawns} meId={meId} explore onHop={hop}
        people={players.filter((p) => pistas.activePlayerIds.includes(p.id))}
      />
      <ActionBar>
        <div className="pawn-row">
        <PawnButton pistas={pistas} players={players} meId={meId} loading={loading} onMove={onMove} />
        {isHost
          ? <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'next' })}>{pistas.hasWinner ? 'Ver quem ganhou' : 'Próxima carta'}</button>
          : <p className="cml-bar-note">{pistas.hasWinner ? 'Temos chegada!' : 'Esperando o host abrir a próxima'}</p>}
        </div>
      </ActionBar>
    </div>
    </TvHold>
  )
}
