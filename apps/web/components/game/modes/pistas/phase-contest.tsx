'use client'

import { useEffect } from 'react'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { TimeBar } from '@/components/game/shared/answer-countdown-bar'
import type { Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import { LookAtTv } from '@/components/game/tv-watch'
import type { PistasState } from '@/lib/game/modes/pistas'
import { PistasCardScene } from './card-scene'
import type { SendMove } from './phase-table'

const VOTE_SECONDS = 5

export function PhasePistasContest({ pistas, players, meId, isHost, loading, expiresAt, onMove, onSound, onTv = false }: {
  pistas: PistasState
  players: Player[]
  meId: string
  isHost: boolean
  loading: boolean
  expiresAt: number | null
  onMove: SendMove
  onSound: (sound: GameSound) => void
  onTv?: boolean
}) {
  const contest = pistas.contest!
  const seconds = useSecondsLeft(expiresAt)
  useEffect(() => { onSound('votacao') }, [onSound])
  const who = players.find((p) => p.id === contest.playerId)
  const host = players.find((p) => p.isHost)
  const mine = meId === contest.playerId
  const voted = meId in contest.votes
  const canVote = contest.hostDecides ? isHost && !mine : !mine && !voted && pistas.activePlayerIds.includes(meId)
  const votes = Object.values(contest.votes)

  return (
    <div className="phase pis-phase">
      {contest.hostDecides
        ? <p className="phase-round">Deu empate. Quem decide é {isHost ? 'você' : host?.nick ?? 'o host'}.</p>
        : <TimeBar pct={((seconds ?? VOTE_SECONDS) / VOTE_SECONDS) * 100} urgent>{seconds ?? VOTE_SECONDS}s pra votar</TimeBar>}
      <div className="pis-contest">
        {who && <Avatar nick={who.nick} color={who.color} size={72} />}
        <p><small>{mine ? 'Você chutou' : `${who?.nick ?? 'Alguém'} chutou`}</small><strong>{contest.text}</strong></p>
      </div>
      {onTv ? !canVote && <LookAtTv /> : <PistasCardScene pistas={pistas} />}
      <ActionBar>
        <p className="phase-status" role="status">
          <span>{canVote ? 'Esse chute valeu?' : mine ? 'A galera está decidindo' : voted ? 'Voto dado' : 'Só esperar'}</span>
          <small>{votes.filter(Boolean).length} valeu, {votes.filter((v) => !v).length} não valeu</small>
        </p>
        {canVote && (
          <div className="pis-vote">
            <button type="button" className="cml-btn cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'vote', ok: false })}><ThumbsDown size={20} /> Não valeu</button>
            <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => onMove({ move: 'vote', ok: true })}><ThumbsUp size={20} /> Valeu</button>
          </div>
        )}
      </ActionBar>
    </div>
  )
}
