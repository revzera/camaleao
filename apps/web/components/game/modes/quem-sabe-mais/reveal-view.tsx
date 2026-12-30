'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { Coin } from '@/components/ui/coin'
import { WinnerHero } from '@/components/table/winner-hero'
import { formatNumber, formatWithUnit } from '@/lib/format-number'
import type { GameState, QsmRoundHistoryEntry } from '@/components/game/game-types'

export function QuemSabeMaisRevealView({
  result,
  players,
  qsmPlayerCoins,
  qsmRoundHistory,
  qsmScoringMode,
  currentPlayerId,
  isHost,
  onReset,
  loading,
  hostNick,
}: {
  result: NonNullable<GameState['result']>
  players: GameState['players']
  qsmPlayerCoins: Record<string, number> | null
  qsmRoundHistory: QsmRoundHistoryEntry[] | null
  qsmScoringMode?: string | null
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
}) {
  const isClosestFarthest = qsmScoringMode === 'closest-farthest'
  const isDraw = result.winner === 'draw'
  const coins = qsmPlayerCoins ?? {}
  const playersById = new Map(players.map((p) => [p.id, p]))
  const standings = Object.entries(coins).sort(([, a], [, b]) => b - a)
  const winnerId = result.winnerPlayerIds?.[0] ?? null
  const winnerPlayer = winnerId ? playersById.get(winnerId) : null
  const iWon = !isDraw && winnerId === currentPlayerId

  useEffect(() => {
    if (isDraw) return
    confetti({
      disableForReducedMotion: true,
      particleCount: 90,
      spread: 65,
      origin: { y: 0.55 },
      colors: ['#F4B53F', '#1E8F76', '#FFFFFF', '#E14B33'],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="phase phase--center">
      <WinnerHero winners={!isDraw && winnerPlayer ? [winnerPlayer] : []} title={isDraw ? 'Empate!' : `${winnerPlayer?.nick ?? 'Alguém'} sabe mais!`}>
        <p className="phase-lead">{isDraw ? 'Ninguém levou' : iWon ? 'Você venceu! 🎉' : 'Você não levou dessa vez'}</p>
      </WinnerHero>

      <ul className="tally">
        {standings.map(([playerId, total], idx) => {
          const p = playersById.get(playerId)
          if (!p) return null
          return (
            <li key={playerId} className={idx === 0 ? 'is-culprit' : undefined}>
              <b className="tally-place">{idx + 1}</b>
              <Avatar nick={p.nick} color={p.color} size={50} shadow={false} />
              <span className="tally-name"><strong>{p.id === currentPlayerId ? 'Você' : p.nick}</strong></span>
              <span className="tally-score">{total}</span>
              <Coin size={20} />
            </li>
          )
        })}
      </ul>
      <p className="phase-note">{isClosestFarthest ? 'Mais pontos vence.' : 'Mais moedas vence.'} Empate no total termina empatado.</p>

      {qsmRoundHistory && qsmRoundHistory.length > 0 && (
        <section style={{ textAlign: 'left' }}>
          <h3 className="cml-label">Histórico de rodadas</h3>
          {qsmRoundHistory.map((round, idx) => (
            <details key={round.questionId} className="history" open={idx === qsmRoundHistory.length - 1}>
              <summary><span>{round.questionText}</span> <strong>{formatWithUnit(round.answer, round.unit)}</strong></summary>
              <ul>
                {round.playerResults.map((pr) => {
                  const p = playersById.get(pr.playerId)
                  if (!p) return null
                  return (
                    <li key={pr.playerId}>
                      <span>{p.nick}</span>
                      <span>{pr.guess === null ? 'não respondeu' : isClosestFarthest || pr.qualified ? formatNumber(pr.guess, round.unit) : `${formatNumber(pr.guess, round.unit)} (estourou)`}</span>
                      <b>{pr.coins > 0 ? `+${pr.coins}` : pr.coins}</b>
                    </li>
                  )
                })}
              </ul>
            </details>
          ))}
        </section>
      )}

      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
