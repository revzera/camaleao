'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { WinnerHero } from '@/components/table/winner-hero'
import { Avatar } from '@/components/ui/avatar'
import type { GameState } from '@/components/game/game-types'
import { TeamDot, teamLabel } from '@/components/game/modes/who-knows-you/phase-team-answering'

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
    burst({ particleCount: 90, spread: 65, origin: { y: 0.55 }, colors: ['#1E8F76', '#F4B53F', '#FFFFFF', '#3A47A6'] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const winners = isDraw ? [] : (teams?.[result.winnerTeamId ?? ''] ?? []).map((m) => ({ id: m.playerId, nick: m.nick, color: m.color }))

  return (
    <div className="phase phase--center">
      <WinnerHero winners={winners} title={isDraw ? 'Empate!' : `${teamLabel(result.winnerTeamId ?? '', teamNames)} venceu!`}>
        {myTeamId && (
          <p className="phase-lead">{isDraw ? 'Seu time empatou' : iWon ? 'Seu time venceu! 🎉' : 'Seu time não levou dessa vez'}</p>
        )}
      </WinnerHero>

      <ul className="tally">
        {ranked.map(([teamId, score], idx) => (
          <li key={teamId} className={!isDraw && teamId === result.winnerTeamId ? 'is-culprit' : undefined}>
            <b className="tally-place">{idx + 1}</b>
            <span className="tally-name">
              <strong><TeamDot teamId={teamId} />{teamLabel(teamId, teamNames)}</strong>
              {teamId === myTeamId && <small>Seu time</small>}
            </span>
            <span className="tally-voters">
              {(teams?.[teamId] ?? []).slice(0, 5).map((m) => <span key={m.playerId}><Avatar nick={m.nick} color={m.color} size={36} shadow={false} disc /></span>)}
            </span>
            <span className="tally-score">{score}</span>
          </li>
        ))}
      </ul>

      {roundHistory && roundHistory.length > 0 && (
        <section style={{ textAlign: 'left' }}>
          <h3 className="cml-label">Como cada um respondeu</h3>
          {roundHistory.map((round, idx) => (
            <details key={round.questionId} className="history" open={idx === roundHistory.length - 1}>
              <summary><span>Rodada {idx + 1}</span></summary>
              {round.teamResults.map((tr) => (
                <div key={tr.teamId} className="history-team">
                  <p><strong>{teamLabel(tr.teamId, teamNames)}</strong> {tr.questionText}{tr.pointsAwarded !== null && <b>+{tr.pointsAwarded}</b>}</p>
                  <ul>
                    {(tr.playerAnswers ?? []).map((a) => (
                      <li key={a.playerId}><span>{a.nick}</span><span>{a.value || 'em branco'}</span></li>
                    ))}
                  </ul>
                </div>
              ))}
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
