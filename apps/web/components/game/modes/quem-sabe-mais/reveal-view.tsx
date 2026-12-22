'use client'

import { useEffect } from 'react'
import { Crown, RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Badge } from '@/components/ui/badge'
import { ReplayBar } from '@/components/ui/action-bar'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { Coin } from '@/components/ui/coin'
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
      colors: ['#F4B53F', '#1E8F76', '#F6EDDC', '#E14B33'],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ textAlign: 'center' }}>
        <Badge tone="gold">Fim de jogo</Badge>
        <h2 style={{ margin: '12px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 32, letterSpacing: '-0.035em', color: 'var(--color-ink)' }}>
          {isDraw ? 'Empate!' : `${winnerPlayer?.nick ?? 'Alguém'} sabe mais!`}
        </h2>
        <p
          style={{
            display: 'inline-block', margin: '10px 0 0', padding: '5px 14px', borderRadius: 99,
            fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
            border: '2px solid var(--color-ink)',
            background: isDraw ? 'var(--color-paper-2)' : iWon ? 'var(--color-teal)' : 'var(--color-tomato)',
            color: isDraw ? 'var(--color-ink)' : '#211B14',
          }}
        >
          {isDraw ? 'Ninguém levou' : iWon ? 'Você venceu! 🎉' : 'Você não levou dessa vez'}
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {standings.map(([playerId, total], idx) => {
          const p = playersById.get(playerId)
          if (!p) return null
          const lead = idx === 0
          return (
            <div
              key={playerId}
              className={lead ? 'on-accent' : undefined}
              style={{
                display: 'flex', alignItems: 'center', gap: 13, border: '2.5px solid var(--color-ink)', borderRadius: 16,
                boxShadow: lead ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard-sm)',
                background: lead ? 'var(--color-marigold)' : 'var(--color-paper)', padding: '13px 15px',
              }}
            >
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--color-ink)', width: 22 }}>{idx + 1}</span>
              <Avatar nick={p.nick} color={p.color} size={42} shadow={false} tilt={lead ? -4 : 0} />
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--color-ink)' }}>
                  {p.nick}{p.id === currentPlayerId ? ' (você)' : ''}
                </span>
                {lead && <Crown size={18} color="var(--color-ink)" />}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Coin size={20} />
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, color: 'var(--color-ink)', lineHeight: 1 }}>{total}</span>
              </div>
            </div>
          )
        })}
      </div>

      <p style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 500, margin: 0 }}>
        {isClosestFarthest
          ? 'Mais pontos vence. Empate no total termina empatado — sem desempate.'
          : 'Mais moedas vence. Empate no total termina empatado — sem desempate.'}
      </p>

      {qsmRoundHistory && qsmRoundHistory.length > 0 && (
        <Card variant="sunken" padding={14}>
          <Badge tone="neutral">Histórico de rodadas</Badge>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 320, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
            {qsmRoundHistory.map((round, idx) => (
              <div key={round.questionId}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Badge tone="paper">Rodada {idx + 1}</Badge>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-faint)', flex: 1 }}>{round.questionText}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, color: 'var(--color-ink)' }}>
                    {round.answer}{round.unit ? ` ${round.unit}` : ''}
                  </span>
                </div>
                {round.playerResults.map((pr) => {
                  const p = playersById.get(pr.playerId)
                  if (!p) return null
                  return (
                    <div key={pr.playerId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '2px dashed var(--color-paper-3)' }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)', width: 64, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.nick}
                      </span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', flex: 1 }}>
                        {pr.guess === null
                          ? <em style={{ color: 'var(--color-ink-faint)', fontWeight: 500 }}>não respondeu</em>
                          : isClosestFarthest || pr.qualified
                          ? pr.guess
                          : `${pr.guess} (estourou)`}
                      </span>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)' }}>
                        {pr.coins > 0 ? `+${pr.coins}` : pr.coins}
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </Card>
      )}

      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
