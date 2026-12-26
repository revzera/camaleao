'use client'

import './clash.css'
import type { CSSProperties } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import type { GameState } from '@/components/game/game-types'
import { LookAtTv } from '@/components/game/tv-watch'
import { TeamDot, teamLabel, TeamScoresRow } from '@/components/game/modes/who-knows-you/phase-team-answering'

export function PhaseRoundReveal({
  game,
  isHost,
  onAdvance,
  loading,
  onTv = false,
}: {
  game: GameState
  isHost: boolean
  onAdvance: () => void
  loading: boolean
  /** As respostas estão na TV: aqui fica só o botão do host. */
  onTv?: boolean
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
    <div className="phase">
      {onTv ? <LookAtTv /> : <TeamScoresRow game={game} />}

      {!onTv && roundResult?.teamResults.map((tr) => {
        const members = teams[tr.teamId] ?? []
        const scored = (tr.pointsAwarded ?? 0) > 0
        const matched = tr.matchedIds ?? []
        const total = tr.playerAnswers?.length ?? 0
        return (
          <section key={tr.teamId} className="team">
            <h3><span><TeamDot teamId={tr.teamId} />{teamLabel(tr.teamId, game.teamNames)}</span></h3>
            {/* "freeAboutMember" tem um alvo por time: cada um mostra a sua pergunta. */}
            <p className="team-question">{tr.questionText}</p>
            {tr.playerAnswers === null ? (
              <p className="team-closed">Aguardando revelação...</p>
            ) : (
              <>
                <ul className="clue-grid">
                  {tr.playerAnswers.map((pa, i) => (
                    <li key={pa.playerId} className={`clue clue--short ${total < 2 ? '' : matched.includes(pa.playerId) ? 'brx-bro' : 'brx-shy'}`} style={{ '--i': i, '--all': total, '--dir': i % 2 ? -1 : 1 } as CSSProperties}>
                      <span className="clue-who">
                        <Avatar nick={pa.nick} color={members.find((m) => m.playerId === pa.playerId)?.color ?? '#999999'} size={38} shadow={false} />
                        <span>{pa.nick}</span>
                      </span>
                      <span className="clue-text" style={{ fontSize: pa.value.length > 24 ? 16 : 20 }}>{pa.value || 'em branco'}</span>
                    </li>
                  ))}
                </ul>
                <p className={`team-points ${scored ? 'is-scored' : ''}`}>
                  <span>{(tr.matchCount ?? 0) <= 1 ? 'Ninguém combinou nada' : `${tr.matchCount} de ${members.length} bateram`}</span>
                  <strong>+{tr.pointsAwarded}</strong>
                </p>
              </>
            )}
          </section>
        )
      })}

      <ActionBar>
        {isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onAdvance} disabled={loading}>{nextLabel}</button>
        ) : (
          <p className="cml-bar-note">Esperando o host revelar</p>
        )}
      </ActionBar>
    </div>
  )
}
