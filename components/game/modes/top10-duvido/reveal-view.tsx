'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import type { GameState, Player } from '@/components/game/game-types'

export function Top10RevealView({
  result,
  players,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  const winnerId = result.winnerPlayerIds?.[0]
  const winner = winnerId ? players.find((p) => p.id === winnerId) : null
  const reveal = result.top10Reveal

  useEffect(() => {
    confetti({
      disableForReducedMotion: true,
      particleCount: 90, spread: 65, origin: { y: 0.55 },
      colors: ['#1E8F76', '#F4B53F', '#F6EDDC', '#3A47A6'],
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Verdict card */}
      <Card
        variant="teal"
        shadow="lg"
        padding={24}
        style={{ textAlign: 'center', animation: 'reveal-pop 0.44s cubic-bezier(0.2,0,0.1,1) both' }}
      >
        {winner && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <Avatar nick={winner.nick} color={winner.color} size={56} tilt={-4} />
          </div>
        )}
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '-0.035em',
            lineHeight: 1.02,
            color: 'var(--color-paper)',
          }}
        >
          {winner ? `${winner.nick} venceu!` : 'Empate!'}
        </h1>
        <p style={{ margin: '10px auto 0', maxWidth: 280, fontSize: 14.5, fontWeight: 600, lineHeight: 1.4, color: 'var(--color-paper)', opacity: 0.9 }}>
          {result.reason}
        </p>
      </Card>

      {/* Lista secreta revelada — em ordem, do top 1 ao top 10, com o valor de cada item */}
      {reveal && (
        <Card padding={16} style={{ animation: 'reveal-pop 0.44s 0.13s cubic-bezier(0.2,0,0.1,1) both' }}>
          <Badge tone="neutral">A lista era: {reveal.title}</Badge>
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 320, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
            {[...reveal.targets].sort((a, b) => a.rank - b.rank).map((t) => {
              const foundBy = reveal.log.find((a) => a.matchedItem === t.id && a.valid)
              const foundNick = foundBy ? players.find((p) => p.id === foundBy.playerId)?.nick : null
              return (
                <div
                  key={t.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 10px', borderRadius: 12,
                    border: '2px solid var(--color-ink)',
                    background: foundNick ? 'var(--color-teal)' : 'var(--color-paper-2)',
                    color: foundNick ? 'var(--color-paper)' : 'var(--color-ink)',
                  }}
                >
                  <span style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12,
                    background: 'var(--color-paper)', color: 'var(--color-ink)',
                    border: '2px solid var(--color-ink)',
                  }}>
                    {t.rank}
                  </span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14.5, flex: 1 }}>
                    {t.names[0]}
                  </span>
                  {t.value && (
                    <span style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.85, whiteSpace: 'nowrap' }}>
                      {t.value}
                    </span>
                  )}
                  {foundNick && (
                    <span style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
                      — {foundNick}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
          {reveal.valueLabel && (
            <p style={{ margin: '8px 2px 0', fontSize: 11, fontWeight: 600, color: 'var(--color-ink-faint)' }}>
              Valor: {reveal.valueLabel}
            </p>
          )}
        </Card>
      )}

      {/* Log completo */}
      {reveal && reveal.log.length > 0 && (
        <Card variant="sunken" padding={14}>
          <Badge tone="neutral">Quem disse o quê</Badge>
          <div style={{ marginTop: 8, maxHeight: 260, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
            {reveal.log.map((a) => {
              const nick = players.find((p) => p.id === a.playerId)?.nick ?? ''
              const challenger = a.challengedBy ? players.find((p) => p.id === a.challengedBy)?.nick : null
              return (
                <div key={`${a.playerId}-${a.order}`} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '2px dashed var(--color-paper-3)' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)', width: 64, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {nick}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', flex: 1 }}>{a.text}</span>
                  <Badge tone={a.valid ? 'success' : 'impostor'}>{a.valid ? 'verdade' : 'blefe'}</Badge>
                  {challenger && (
                    <span style={{ fontSize: 11, color: 'var(--color-ink-faint)', fontWeight: 600 }}>duvidado por {challenger}</span>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {isHost && (
        <Button variant="primary" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <RotateCcw size={18} /> Jogar de novo
        </Button>
      )}
    </div>
  )
}
