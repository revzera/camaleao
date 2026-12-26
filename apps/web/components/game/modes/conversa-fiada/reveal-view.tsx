'use client'

import { useEffect } from 'react'
import { Crown, RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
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
  const size = winners.length > 4 ? 72 : winners.length > 1 ? 116 : 190

  return (
    <div className="phase phase--center">
      {/* Aqui o rosto vai com o círculo na cor da pessoa, que é como ela se acha. */}
      {hasWinner && (
        <div className="winner winner-faces fia-winners">
          {winners.map((w) => (
            <span key={w.id}>
              <Crown className="winner-crown" size={Math.round(size * 0.42)} fill="var(--card)" color="#141414" strokeWidth={1.8} aria-hidden />
              <Avatar nick={w.nick} color={w.color} size={size} disc />
            </span>
          ))}
        </div>
      )}
      <WinnerHero winners={[]} title={hasWinner ? winners.map((p) => (p.id === currentPlayerId ? 'Você' : p.nick)).join(' e ') : 'Ninguém ganhou'}>
        <p className="phase-lead">{result.reason}{hasWinner && fiada ? `, com ${points(fiada.scores[winners[0].id] ?? 0)}.` : '.'}</p>
      </WinnerHero>
      {lie && (
        <section>
          <h3 className="cml-label">A mentira da noite</h3>
          <div className="fia-lie">
            <p><b>{lie.word}:</b> {lie.text}</p>
            <FiadaChips ids={lie.authorIds} players={players} meId={currentPlayerId} />
            <small>Enganou {people(lie.fooledIds.length)}</small>
            <FiadaChips ids={lie.fooledIds} players={players} meId={currentPlayerId} />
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
