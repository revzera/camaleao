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
  teamNames,
  roundHistory,
  currentPlayerId,
  isHost,
  onReset,
  loading,
}: {
  result: NonNullable<GameState['result']>
  teams: GameState['teams']
  teamNames: GameState['teamNames']
  roundHistory: GameState['roundHistory']
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
}) {
  const teamScores = result.teamScores ?? {}
  const isDraw = result.winner === 'draw'
  const ranked = Object.entries(teamScores).sort(([, a], [, b]) => b - a)

  const myTeamId = Object.entries(teams ?? {}).find(([, members]) =>
    members.some((m) => m.playerId === currentPlayerId),
  )?.[0]
  const iWon = !isDraw && myTeamId === result.winnerTeamId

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
          {isDraw ? 'Ninguém levou' : `${teamLabel(result.winnerTeamId ?? '', teamNames)} venceu!`}
        </h2>
        {/* Deixa explícito pro jogador se foi ele que ganhou ou perdeu — o
            placar sozinho exige comparar números, isso aqui não. */}
        {myTeamId && (
          <p
            style={{
              display: 'inline-block', margin: '10px 0 0', padding: '5px 14px', borderRadius: 99,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
              border: '2px solid var(--color-ink)',
              background: isDraw ? 'var(--color-paper-2)' : iWon ? 'var(--color-teal)' : 'var(--color-tomato)',
              color: isDraw ? 'var(--color-ink)' : 'var(--color-paper)',
            }}
          >
            {isDraw ? 'Seu time empatou' : iWon ? 'Seu time venceu! 🎉' : 'Seu time não levou dessa vez'}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ranked.map(([teamId, score], idx) => {
          const members = teams?.[teamId] ?? []
          const lead = !isDraw && teamId === result.winnerTeamId
          const isMine = teamId === myTeamId
          return (
            <div
              key={teamId}
              style={{
                position: 'relative',
                border: isMine ? '3px solid var(--color-indigo)' : '2.5px solid var(--color-ink)', borderRadius: 18,
                boxShadow: lead ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard)',
                background: lead ? 'var(--color-marigold)' : 'var(--color-paper)', padding: 15,
              }}
            >
              {isMine && (
                <span style={{ position: 'absolute', top: -11, left: 14 }}>
                  <Badge tone="info">Seu time</Badge>
                </span>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--color-ink)', width: 26 }}>{idx + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--color-ink)' }}>{teamLabel(teamId, teamNames)}</span>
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

      {roundHistory && roundHistory.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', textAlign: 'center' }}>
            Log da partida
          </span>
          {roundHistory.map((round, idx) => (
            <div
              key={round.questionId}
              style={{ border: '2px solid var(--color-ink)', borderRadius: 16, boxShadow: 'var(--shadow-hard-sm)', background: 'var(--color-paper)', overflow: 'hidden' }}
            >
              <div style={{ padding: '9px 13px', background: 'var(--color-paper-2)', borderBottom: '2px solid var(--color-ink)' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11, color: 'var(--color-ink-soft)' }}>Rodada {idx + 1}</span>
              </div>
              <div style={{ padding: '10px 13px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {round.teamResults.map((tr) => (
                  <div key={tr.teamId}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13.5, color: 'var(--color-ink)' }}>{teamLabel(tr.teamId, teamNames)}</span>
                      {tr.pointsAwarded !== null && (
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, color: 'var(--color-ink-soft)' }}>+{tr.pointsAwarded}</span>
                      )}
                    </div>
                    <p style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 600, color: 'var(--color-ink-soft)', lineHeight: 1.3 }}>
                      {tr.questionText}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {(tr.playerAnswers ?? []).map((a) => (
                        <div key={a.playerId} style={{ display: 'flex', gap: 8, fontSize: 13 }}>
                          <span style={{ fontWeight: 700, color: 'var(--color-ink)', minWidth: 70 }}>{a.nick}</span>
                          <span style={{ color: 'var(--color-ink-soft)' }}>{a.value || '—'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {isHost && (
        <Button variant="accent" size="lg" fullWidth onClick={onReset} disabled={loading}>
          <RotateCcw size={17} /> Voltar pro lobby
        </Button>
      )}
    </div>
  )
}
