'use client'

import { useEffect } from 'react'
import { Crown, RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Badge } from '@/components/ui/badge'
import { ReplayBar } from '@/components/ui/action-bar'
import { Card } from '@/components/ui/card'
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
  hostNick,
}: {
  result: NonNullable<GameState['result']>
  teams: GameState['teams']
  teamNames: GameState['teamNames']
  roundHistory: GameState['roundHistory']
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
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
              color: isDraw ? 'var(--color-ink)' : '#211B14',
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
              className={lead ? 'on-accent' : undefined}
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

      {/* Log completo — mesmo molde do Top 10 & Duvido/Camaleão: um card
          "sunken" único, badge de seção, linhas separadas por traço
          pontilhado (nick + resposta), em vez de uma pilha de cards por
          rodada/time aninhados. */}
      {roundHistory && roundHistory.length > 0 && (
        <Card variant="sunken" padding={14}>
          <Badge tone="neutral">Como cada um respondeu</Badge>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 320, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
            {roundHistory.map((round, idx) => (
              <div key={round.questionId}>
                <div style={{ marginBottom: 6 }}>
                  <Badge tone="paper">Rodada {idx + 1}</Badge>
                </div>
                {round.teamResults.map((tr) => (
                  <div key={tr.teamId} style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, color: 'var(--color-ink-soft)' }}>
                        {teamLabel(tr.teamId, teamNames)}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-faint)', flex: 1 }}>
                        {tr.questionText}
                      </span>
                      {tr.pointsAwarded !== null && (
                        <Badge tone={tr.pointsAwarded > 0 ? 'success' : 'impostor'}>+{tr.pointsAwarded}</Badge>
                      )}
                    </div>
                    {(tr.playerAnswers ?? []).map((a) => (
                      <div key={a.playerId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '2px dashed var(--color-paper-3)' }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink-soft)', width: 64, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {a.nick}
                        </span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', flex: 1 }}>
                          {a.value || <em style={{ color: 'var(--color-ink-faint)', fontWeight: 500 }}>em branco</em>}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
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
