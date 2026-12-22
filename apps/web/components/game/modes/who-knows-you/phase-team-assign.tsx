'use client'

import { Users, Repeat2, Clock, Play } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ActionBar } from '@/components/ui/action-bar'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import type { GameState } from '@/components/game/game-types'
import { teamLabel, teamColor } from '@/components/game/modes/who-knows-you/phase-team-answering'

export function PhaseTeamAssign({
  game,
  currentPlayerId,
  isHost,
  loading,
  onSwitchTeam,
  onConfirm,
}: {
  game: GameState
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onSwitchTeam: (teamId: string) => void
  onConfirm: () => void
}) {
  const teams = game.teams ?? {}
  const myTeamId = Object.keys(teams).find((tId) => teams[tId].some((p) => p.playerId === currentPlayerId))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-flex', width: 60, height: 60, borderRadius: 16,
            border: '2.5px solid var(--color-ink)', background: 'var(--color-indigo)',
            alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)',
            transform: 'rotate(-5deg)', marginBottom: 10,
          }}
        >
          <Users size={28} color="var(--color-paper)" />
        </div>
        <div>
          <Badge tone="neutral">Times sorteados</Badge>
          <h2 style={{ margin: '10px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.03em', color: 'var(--color-ink)' }}>
            Quer trocar de time?
          </h2>
          <p style={{ margin: '8px auto 0', maxWidth: 300, fontSize: 13.5, fontWeight: 500, color: 'var(--color-ink-soft)', lineHeight: 1.4 }}>
            Ainda dá tempo de mudar — toque em &ldquo;Entrar nesse time&rdquo; onde quiser jogar.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {Object.keys(teams).map((teamId) => {
          const members = teams[teamId]
          const isMine = teamId === myTeamId
          return (
            <Card key={teamId} padding={14} style={isMine ? { border: `3px solid ${teamColor(teamId, teams)}` } : undefined}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--color-ink)' }}>
                  {teamLabel(teamId, game.teamNames)}
                </span>
                {isMine && <Badge tone="info">Você está aqui</Badge>}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: isMine ? 0 : 12 }}>
                {members.map((m) => (
                  <div key={m.playerId} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, width: 56 }}>
                    <Avatar nick={m.nick} color={m.color} size={44} />
                    <span style={{
                      fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11.5, color: 'var(--color-ink)',
                      maxWidth: 56, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {m.nick}
                    </span>
                  </div>
                ))}
                {members.length === 0 && (
                  <span style={{ fontSize: 12.5, color: 'var(--color-ink-faint)', fontWeight: 600, padding: '8px 0' }}>
                    Ninguém aqui ainda
                  </span>
                )}
              </div>
              {!isMine && (
                <Button variant="secondary" size="sm" fullWidth onClick={() => onSwitchTeam(teamId)} disabled={loading}>
                  <Repeat2 size={15} /> Entrar nesse time
                </Button>
              )}
            </Card>
          )
        })}
      </div>

      {isHost ? (
        <ActionBar>
          <Button variant="accent" size="lg" fullWidth onClick={onConfirm} disabled={loading}>
            <Play size={17} /> Começar a partida
          </Button>
        </ActionBar>
      ) : (
        <Card variant="sunken" padding={13}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, justifyContent: 'center' }}>
            <Clock size={16} color="var(--color-ink-soft)" />
            <span style={{ fontWeight: 600, color: 'var(--color-ink-soft)', fontSize: 14 }}>
              Esperando o host começar
            </span>
          </div>
        </Card>
      )}
    </div>
  )
}
