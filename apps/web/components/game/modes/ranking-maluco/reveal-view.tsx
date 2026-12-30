'use client'

import './ranking-maluco.css'
import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { WinnerHero } from '@/components/table/winner-hero'
import { standings } from '@/components/game/modes/na-medida/standings'
import type { GameState, Player } from '@/components/game/game-types'
import type { RankState } from '@/lib/game/modes/ranking-maluco'
import { endLines } from './lines'

export function RankRevealView({ result, players, rank, currentPlayerId, isHost, onReset, loading, hostNick }: {
  result: NonNullable<GameState['result']>
  players: Player[]
  rank: RankState | null
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
}) {
  const winnerIds = result.winnerPlayerIds ?? []
  const winners = players.filter((p) => winnerIds.includes(p.id))
  const hasWinner = winners.length > 0
  useEffect(() => {
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 110, spread: 75, origin: { y: 0.4 }, colors: ['#FFD84D', '#5A3FA8', '#FFFFFF', '#141414'] })
  }, [hasWinner])
  const nick = (id: string) => (id === currentPlayerId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Quem saiu')

  return (
    <div className="phase phase--center">
      <WinnerHero disc winners={winners} title={hasWinner ? winners.map((p) => nick(p.id)).join(' e ') : 'Ninguém ganhou'}>
        <p className="phase-lead">{hasWinner ? `Quem mais entende da galera, com ${result.reason}.` : `${result.reason}.`}</p>
      </WinnerHero>
      {rank && endLines(rank, nick).map((line) => <p key={line} className="rank-highlight">{line}</p>)}
      {rank && (
        <section>
          <h3 className="cml-label">Classificação</h3>
          <ol className="tally">
            {standings(rank, players).map(({ player: p, place, score }) => (
              <li key={p.id} className={winnerIds.includes(p.id) ? 'is-culprit' : undefined}>
                <span className="tally-score">{place}º</span>
                <Avatar nick={p.nick} color={p.color} size={44} shadow={false} disc />
                <span className="tally-name"><strong>{nick(p.id)}</strong></span>
                <span className="tally-score">{score}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
