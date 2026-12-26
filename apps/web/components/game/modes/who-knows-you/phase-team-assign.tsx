'use client'

import { Repeat2, Play } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import type { GameState } from '@/components/game/game-types'
import { TeamDot, teamLabel } from '@/components/game/modes/who-knows-you/phase-team-answering'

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
    <div className="phase">
      <div>
        <h2 className="phase-title">Quer trocar de time?</h2>
        <p className="phase-lead">Os times foram sorteados. Ainda dá tempo de mudar.</p>
      </div>

      {Object.keys(teams).map((teamId) => {
        const members = teams[teamId]
        const isMine = teamId === myTeamId
        return (
          <section key={teamId} className={`team ${isMine ? 'team--mine' : ''}`}>
            <h3>
              <span><TeamDot teamId={teamId} />{teamLabel(teamId, game.teamNames)}</span>
              {isMine && <small>Você está aqui</small>}
            </h3>
            <div className="team-heads">
              {members.map((m) => (
                <span key={m.playerId}>
                  <Avatar nick={m.nick} color={m.color} size={58} shadow={false} />
                  <span>{m.nick}</span>
                </span>
              ))}
              {members.length === 0 && <p className="phase-note">Ninguém aqui ainda</p>}
            </div>
            {!isMine && (
              <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={() => onSwitchTeam(teamId)} disabled={loading}>
                <Repeat2 size={19} /> Entrar nesse time
              </button>
            )}
          </section>
        )
      })}

      <ActionBar>
        {isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onConfirm} disabled={loading}>
            Começar a partida <Play size={19} />
          </button>
        ) : (
          <p className="cml-bar-note">Esperando o host começar</p>
        )}
      </ActionBar>
    </div>
  )
}
