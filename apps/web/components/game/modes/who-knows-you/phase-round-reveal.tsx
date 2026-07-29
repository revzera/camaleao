'use client'

import { Eye, EyeOff, Clock, CircleCheckBig, TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import type { GameState } from '@/components/game/game-types'
import { teamLabel, teamColor, TeamScoresRow } from '@/components/game/modes/who-knows-you/phase-team-answering'

export function PhaseRoundReveal({
  game,
  isHost,
  onAdvance,
  loading,
}: {
  game: GameState
  isHost: boolean
  onAdvance: () => void
  loading: boolean
}) {
  const teams = game.teams ?? {}
  const roundResult = game.currentRoundResult
  const revealOrder = game.revealOrder ?? []
  const revealStep = game.revealStep
  const teamsCount = revealOrder.length
  const isLastRound = (game.currentRound ?? 0) >= (game.roundCount ?? 0)

  const nextLabel =
    revealStep < teamsCount
      ? `Revelar ${teamLabel(revealOrder[revealStep], game.teamNames)}`
      : isLastRound
      ? 'Ver placar final'
      : 'Próxima rodada'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Badge tone="neutral">Rodada {game.currentRound} de {game.roundCount}</Badge>
        <Badge tone="info">Revelação</Badge>
      </div>

      <TeamScoresRow game={game} showMembers />

      {roundResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {roundResult.teamResults.map((tr, i) => (
            <RevealTeamCard key={tr.teamId} teamResult={tr} teams={teams} teamNames={game.teamNames} order={i + 1} />
          ))}
        </div>
      )}

      {isHost ? (
        <Button variant="accent" size="lg" fullWidth onClick={onAdvance} disabled={loading}>
          {nextLabel} <Eye size={18} />
        </Button>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              Esperando o host revelar
            </span>
          </div>
        </Card>
      )}
    </div>
  )
}

function RevealTeamCard({
  teamResult,
  teams,
  teamNames,
  order,
}: {
  teamResult: NonNullable<GameState['currentRoundResult']>['teamResults'][number]
  teams: NonNullable<GameState['teams']>
  teamNames: GameState['teamNames']
  order: number
}) {
  const members = teams[teamResult.teamId] ?? []
  const revealed = teamResult.playerAnswers !== null
  const color = teamColor(teamResult.teamId, teams)

  return (
    <div style={{ border: '2.5px solid var(--color-ink)', borderRadius: 18, overflow: 'hidden', boxShadow: 'var(--shadow-hard)', background: 'var(--color-paper)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', background: color, borderBottom: revealed ? '2.5px solid var(--color-ink)' : 'none' }}>
        <div style={{ display: 'flex' }}>
          {members.map((m, i) => (
            <span key={m.playerId} style={{ marginLeft: i ? -10 : 0 }}>
              <Avatar nick={m.nick} color={m.color} size={30} shadow={false} />
            </span>
          ))}
        </div>
        <span style={{ flex: 1, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--color-paper)' }}>
          {teamLabel(teamResult.teamId, teamNames)}
        </span>
        <Badge tone="paper">{order}º</Badge>
      </div>

      {/* Pergunta já resolvida pra este time — "freeAboutMember" tem um alvo
          diferente por time, então cada card mostra o texto certo pro seu alvo. */}
      <p style={{ margin: 0, padding: '10px 14px 0', fontSize: 13, fontWeight: 600, color: 'var(--color-ink-soft)', background: 'var(--color-paper-2)' }}>
        {teamResult.questionText}
      </p>

      {!revealed ? (
        <div style={{ padding: '20px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, background: 'var(--color-paper-2)' }}>
          <EyeOff size={17} color="var(--color-ink-soft)" />
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-ink-soft)' }}>Aguardando revelação...</span>
        </div>
      ) : (
        <div style={{ padding: '12px 14px', animation: 'reveal-pop 0.35s cubic-bezier(0.2,0,0.1,1)' }}>
          {teamResult.playerAnswers!.map((pa, i) => (
            <div key={pa.playerId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: i < teamResult.playerAnswers!.length - 1 ? '2px dashed var(--color-paper-3)' : 'none' }}>
              <Avatar nick={pa.nick} color={members.find((m) => m.playerId === pa.playerId)?.color ?? '#999'} size={30} shadow={false} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink-soft)', width: 60, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {pa.nick}
              </span>
              <span style={{ flex: 1, fontSize: 15, fontWeight: 600, color: 'var(--color-ink)' }}>{pa.value}</span>
            </div>
          ))}
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12,
              padding: '10px 12px', borderRadius: 12, border: '2.5px solid var(--color-ink)',
              background: (teamResult.pointsAwarded ?? 0) > 0 ? 'var(--color-marigold)' : 'var(--color-paper-2)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13.5, color: 'var(--color-ink)' }}>
              {(teamResult.pointsAwarded ?? 0) > 0 ? <CircleCheckBig size={17} /> : <TriangleAlert size={17} />}
              {(teamResult.matchCount ?? 0) <= 1
                ? 'Ninguém combinou nada'
                : `${teamResult.matchCount} de ${members.length} bateram`}
            </span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19, color: 'var(--color-ink)' }}>
              +{teamResult.pointsAwarded}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
