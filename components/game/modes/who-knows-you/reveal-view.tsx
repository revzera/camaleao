'use client'

import { useEffect } from 'react'
import { Crown, RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import type { GameState } from '@/components/game/game-types'
import { teamLabel } from '@/components/game/modes/who-knows-you/phase-team-answering'

export function WhoKnowsYouRevealView({
  result,
  teams,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  teams: GameState['teams']
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  const teamScores = result.teamScores ?? {}
  const isDraw = result.winner === 'draw'
  const ranked = Object.entries(teamScores).sort(([, a], [, b]) => b - a)

  useEffect(() => {
    if (isDraw) return
    const burst = (opts: Parameters<typeof confetti>[0]) => confetti({ disableForReducedMotion: true, ...opts })
    burst({ particleCount: 90, spread: 65, origin: { y: 0.55 }, colors: ['#1E8F76', '#F4B53F', '#F6EDDC', '#3A47A6'] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ textAlign: 'center' }}>
        <Badge tone={isDraw ? 'neutral' : 'info'}>{isDraw ? 'Empate!' : 'Fim de jogo'}</Badge>
        <h2 style={{ margin: '12px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30, letterSpacing: '-0.03em', color: 'var(--color-ink)' }}>
          {isDraw ? 'Ninguém levou' : `${teamLabel(result.winnerTeamId ?? '')} venceu!`}
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ranked.map(([teamId, score], idx) => {
          const members = teams?.[teamId] ?? []
          const lead = !isDraw && teamId === result.winnerTeamId
          return (
            <div
              key={teamId}
              style={{
                border: '2.5px solid var(--color-ink)', borderRadius: 18,
                boxShadow: lead ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard)',
                background: lead ? 'var(--color-marigold)' : 'var(--color-paper)', padding: 15,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--color-ink)', width: 26 }}>{idx + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--color-ink)' }}>{teamLabel(teamId)}</span>
                    {lead && <Crown size={17} color="var(--color-ink)" />}
                  </div>
                  <div style={{ display: 'flex', marginTop: 7 }}>
                    {members.map((m, i) => (
                      <span key={m.playerId} style={{ marginLeft: i ? -9 : 0 }}>
                        <Avatar nick={m.nick} color={m.color} size={30} shadow={false} />
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: 'var(--color-ink)', lineHeight: 1 }}>{score}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-ink-soft)' }}>pontos</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--color-ink-soft)', fontWeight: 500, margin: 0 }}>
        Empate é resultado válido — sem desempate.
      </p>

      {isHost && (
        <Button variant="accent" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <RotateCcw size={17} /> Voltar pro lobby
        </Button>
      )}
    </div>
  )
}
