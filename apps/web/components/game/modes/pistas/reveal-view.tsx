'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { WinnerHero } from '@/components/table/winner-hero'
import type { GameState, Player } from '@/components/game/game-types'
import type { PistasState } from '@/lib/game/modes/pistas'
import { PistasBoardScene } from './board-scene'

export function PistasRevealView({ result, players, pistas, currentPlayerId, isHost, onReset, loading, hostNick }: {
  result: NonNullable<GameState['result']>
  players: Player[]
  pistas: PistasState | null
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
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 110, spread: 75, origin: { y: 0.4 }, colors: ['#FF9BD2', '#FFD02B', '#FFFFFF', '#141414'] })
  }, [hasWinner])
  const scores = pistas?.scores ?? {}
  const rows = players.filter((p) => pistas?.activePlayerIds.includes(p.id)).sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0))
  // Quem empata divide a posição.
  const place = (id: string) => rows.filter((p) => (scores[p.id] ?? 0) > (scores[id] ?? 0)).length + 1

  return (
    <div className="phase phase--center">
      <WinnerHero winners={winners} title={hasWinner ? winners.map((p) => (p.id === currentPlayerId ? 'Você' : p.nick)).join(' e ') : 'Ninguém ganhou'}>
        <p className="phase-lead">{result.reason}{hasWinner ? `, com ${scores[winners[0].id] ?? 0} pontos.` : '.'}</p>
      </WinnerHero>
      {pistas && <div className="pis-final"><PistasBoardScene goal={pistas.goal} scores={scores} pawns={pistas.pawns} people={rows} meId={currentPlayerId} /></div>}
      <section>
        <h3 className="cml-label">Classificação</h3>
        <ol className="tally">
          {rows.map((p) => (
            <li key={p.id} className={winnerIds.includes(p.id) ? 'is-culprit' : undefined}>
              <span className="tally-score">{place(p.id)}º</span>
              <Avatar nick={p.nick} color={p.color} size={44} shadow={false} />
              <span className="tally-name"><strong>{p.id === currentPlayerId ? 'Você' : p.nick}</strong></span>
              <span className="tally-score">{scores[p.id] ?? 0}</span>
            </li>
          ))}
        </ol>
      </section>
      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
