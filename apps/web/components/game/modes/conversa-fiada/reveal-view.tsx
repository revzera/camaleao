'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { WinnerHero } from '@/components/table/winner-hero'
import type { GameState, Player } from '@/components/game/game-types'
import type { FiadaState } from '@/lib/game/modes/conversa-fiada'
import { FiadaChips, FiadaScores, people, points } from './parts'
import './fiada.css'

export function FiadaRevealView({ result, players, fiada, currentPlayerId, isHost, onReset, loading, hostNick }: {
  result: NonNullable<GameState['result']>
  players: Player[]
  fiada: FiadaState | null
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
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 110, spread: 75, origin: { y: 0.4 }, colors: ['#FBE7B2', '#FFD02B', '#FFFFFF', '#141414'] })
  }, [hasWinner])
  const lie = fiada?.bestLie

  return (
    <div className="phase phase--center">
      <WinnerHero winners={winners} title={hasWinner ? winners.map((p) => (p.id === currentPlayerId ? 'Você' : p.nick)).join(' e ') : 'Ninguém ganhou'}>
        <p className="phase-lead">{result.reason}{hasWinner && fiada ? `, com ${points(fiada.scores[winners[0].id] ?? 0)}.` : '.'}</p>
      </WinnerHero>
      {lie && (
        <section>
          <h3 className="cml-label">A mentira da noite</h3>
          <div className="fia-lie">
            <p><b>{lie.word}:</b> {lie.text}</p>
            <FiadaChips ids={lie.authorIds} players={players} meId={currentPlayerId} />
            <small>Enganou {people(lie.fooled)}</small>
          </div>
        </section>
      )}
      {fiada && <FiadaScores fiada={fiada} players={players} meId={currentPlayerId} winnerIds={winnerIds} />}
      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
