'use client'

import { useState } from 'react'
import { Check, Pencil } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TableRing } from '@/components/table/table-ring'
import { GameCard } from '@/components/table/game-card'
import type { GameState } from '@/components/game/game-types'
import { teamColor } from '@/components/game/modes/who-knows-you/team-color'
import { LookAtTv } from '@/components/game/tv-watch'

export function teamLabel(teamId: string, teamNames?: Record<string, string> | null): string {
  const custom = teamNames?.[teamId]
  if (custom) return custom
  const n = teamId.match(/\d+/)?.[0]
  return n ? `Time ${n}` : teamId
}

/** A bolinha na cor do time, a mesma da TV. */
export function TeamDot({ teamId }: { teamId: string }) {
  return <i className="team-dot" style={{ background: teamColor(teamId) }} aria-hidden />
}

const QUESTION_TAGS: Record<string, string> = {
  player: 'Sobre um colega',
  free: 'Sobre o time',
  freeAboutMember: 'Sobre um alvo',
}

/** Rodada e placar dos times numa linha só. */
export function TeamScoresRow({ game, currentPlayerId, scores, up }: {
  game: GameState
  currentPlayerId?: string
  /** Na revelação, o placar já com o que saiu nesta rodada. */
  scores?: Record<string, number>
  /** O time que acabou de pontuar. */
  up?: string | null
}) {
  const teams = game.teams ?? {}
  return (
    <div>
      <p className="phase-round">
        Rodada {game.currentRound} de {game.roundCount}
        {game.currentQuestion && QUESTION_TAGS[game.currentQuestion.type] ? ` · ${QUESTION_TAGS[game.currentQuestion.type]}` : ''}
      </p>
      <ul className="team-scores">
        {Object.keys(teams).map((teamId) => (
          <li key={teamId} className={teams[teamId].some((m) => m.playerId === currentPlayerId) ? 'is-mine' : undefined}>
            <span><TeamDot teamId={teamId} />{teamLabel(teamId, game.teamNames)}</span>
            <strong key={up === teamId ? 'subiu' : 'placar'} className={up === teamId ? 'brx-up' : undefined}>{(scores ?? game.teamScores)?.[teamId] ?? 0}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function PhaseTeamAnswering({
  game,
  currentPlayerId,
  teamAnswerInput,
  setTeamAnswerInput,
  onSend,
  loading,
  sessionMode,
  isHost,
  onSkipPending,
  onRenameTeam,
  onTv = false,
}: {
  game: GameState
  currentPlayerId: string
  teamAnswerInput: string
  setTeamAnswerInput: (v: string) => void
  onSend: (value: string) => void
  loading: boolean
  sessionMode: 'local' | 'online'
  isHost: boolean
  onSkipPending: () => void
  onRenameTeam: (teamId: string, name: string) => void
  /** O placar e quem já respondeu estão na TV. */
  onTv?: boolean
}) {
  const teams = game.teams ?? {}
  const myTeamId = Object.keys(teams).find((tId) => teams[tId].some((p) => p.playerId === currentPlayerId))
  const myTeam = (myTeamId ? teams[myTeamId] : []) ?? []
  // Inclui a si mesmo de propósito — perguntas tipo "colega" às vezes a
  // resposta mais honesta é a própria pessoa, e forçar excluir distorcia.
  const teammates = myTeam.filter((p) => !game.departedPlayerIds.includes(p.playerId))
  const alreadyAnswered = game.answeredPlayerIds.includes(currentPlayerId)
  const question = game.currentQuestion
  const targetNick = question?.type === 'freeAboutMember' && myTeamId ? question.targetByTeam?.[myTeamId] : undefined
  const questionText = targetNick ? question!.text.replace('{target}', targetNick) : (question?.text ?? '')

  const everyone = Object.values(teams).flat().filter((p) => !game.departedPlayerIds.includes(p.playerId))
  const pendingCount = everyone.length - game.answeredPlayerIds.length

  // Mostra quem é o time uma vez, logo na primeira rodada — dispensável,
  // depois disso o jogador já sabe e o placar/times aparecem em toda tela.
  const [showTeamIntro, setShowTeamIntro] = useState(game.currentRound === 1)
  const [renaming, setRenaming] = useState(false)
  // Resposta não tem volta: a carta fica com o colega até a pessoa confirmar.
  const [picked, setPicked] = useState<{ questionId?: string; playerId: string } | null>(null)
  const [nameInput, setNameInput] = useState('')

  function startRenaming() {
    setNameInput(myTeamId ? teamLabel(myTeamId, game.teamNames) : '')
    setRenaming(true)
  }
  function confirmRename() {
    const name = nameInput.trim()
    if (name && myTeamId) onRenameTeam(myTeamId, name)
    setRenaming(false)
  }

  const table = teammates.map((p) => ({ id: p.playerId, nick: p.nick, color: p.color }))

  if (showTeamIntro && teammates.length > 0) {
    return (
      <div className="phase phase--fill">
        <h2 className="phase-title">Seu time</h2>
        {renaming ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <Input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && confirmRename()}
              placeholder={myTeamId ? teamLabel(myTeamId, game.teamNames) : ''}
              maxLength={24}
              autoFocus
              style={{ flex: 1, textAlign: 'center' }}
            />
            <Button variant="primary" size="md" onClick={confirmRename} disabled={!nameInput.trim()} aria-label="Salvar nome">
              <Check size={20} />
            </Button>
          </div>
        ) : (
          <button type="button" className="cml-btn cml-btn--ghost" style={{ alignSelf: 'center' }} onClick={startRenaming}>
            {myTeamId && <TeamDot teamId={myTeamId} />}{myTeamId ? teamLabel(myTeamId, game.teamNames) : ''} <Pencil size={16} aria-label="Trocar o nome" />
          </button>
        )}
        <TableRing people={table} meId={currentPlayerId}>
          <GameCard art modeId="who-knows-you" className="toss-card">Pensem igual</GameCard>
        </TableRing>
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={() => setShowTeamIntro(false)}>
            Beleza, vamos lá!
          </button>
        </ActionBar>
      </div>
    )
  }

  const givesCard = question?.type === 'player' && !alreadyAnswered
  const givenTo = picked && picked.questionId === question?.id ? picked.playerId : null
  const givenNick = givenTo === currentPlayerId ? 'você' : teammates.find((p) => p.playerId === givenTo)?.nick

  return (
    <div className="phase phase--fill">
      {!onTv && <TeamScoresRow game={game} currentPlayerId={currentPlayerId} />}

      {alreadyAnswered ? (
        <h2 className="phase-title">Resposta enviada!</h2>
      ) : (
        <div
          key={question?.id}
          style={{ animation: sessionMode === 'online' ? 'question-pop-online 0.45s cubic-bezier(0.2,0,0.1,1)' : 'question-pop-local 0.2s ease-out' }}
        >
          <h2 className="phase-question">{questionText}</h2>
          {targetNick && <p className="phase-note" style={{ marginTop: 6 }}>{targetNick} também responde sobre si</p>}
        </div>
      )}

      {/* Só o próprio time senta aqui: é com ele que a resposta precisa bater. */}
      {onTv && alreadyAnswered ? <LookAtTv /> : <TableRing
        people={table}
        meId={currentPlayerId}
        height={givesCard ? undefined : 'clamp(310px, 42dvh, 420px)'}
        onSeat={givesCard ? (p) => { if (!loading) setPicked({ questionId: question?.id, playerId: p.id }) } : undefined}
        seatLabel={givesCard ? (p) => (p.id === currentPlayerId ? 'Dar a carta pra você' : `Dar a carta pra ${p.nick}`) : undefined}
        lit={(p) => givesCard && p.id === givenTo}
        badge={(p) => (game.answeredPlayerIds.includes(p.id) ? <span className="seat-check"><Check size={15} strokeWidth={4} /></span> : null)}
        toss={givesCard ? { givenTo, disabled: loading } : undefined}
      >
        <GameCard art modeId="who-knows-you" className="toss-card">{givesCard ? 'É a sua cara' : 'Pensem igual'}</GameCard>
      </TableRing>}

      {alreadyAnswered ? (
        <>
          <p className="phase-status" role="status">
            {game.answeredPlayerIds.length} de {everyone.length} responderam
          </p>
          {isHost && pendingCount > 0 && (
            <ActionBar>
              <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={onSkipPending} disabled={loading}>
                Pular quem não respondeu ({pendingCount} AFK)
              </button>
            </ActionBar>
          )}
        </>
      ) : givesCard ? (
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={() => givenTo && onSend(givenTo)} disabled={loading || !givenTo}>
            {givenNick ? `Confirmar ${givenNick}` : 'Dê a carta pra alguém'}
          </button>
        </ActionBar>
      ) : (
        <ActionBar>
          <Input
            value={teamAnswerInput}
            onChange={(e) => setTeamAnswerInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSend(teamAnswerInput)}
            placeholder="Sua resposta..."
            maxLength={100}
            style={{ textAlign: 'center' }}
            autoFocus
          />
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" style={{ marginTop: 10 }} onClick={() => onSend(teamAnswerInput)} disabled={loading || !teamAnswerInput.trim()}>
            Confirmar resposta
          </button>
        </ActionBar>
      )}
    </div>
  )
}
