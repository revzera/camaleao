'use client'

import { useState } from 'react'
import { CircleCheckBig, Info, Users, Pencil, Check as CheckIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ActionBar } from '@/components/ui/action-bar'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'
import type { GameState } from '@/components/game/game-types'

// who-knows-you: rótulo amigável + cor estável por time (não há "nome de time"
// no modelo de dados, só um id como "team-1" — a cor vem da mesma paleta usada
// pros avatares dos jogadores, indexada pela posição do time).
export function teamLabel(teamId: string, teamNames?: Record<string, string> | null): string {
  const custom = teamNames?.[teamId]
  if (custom) return custom
  const n = teamId.match(/\d+/)?.[0]
  return n ? `Time ${n}` : teamId
}
export function teamColor(teamId: string, teams: NonNullable<GameState['teams']>): string {
  const idx = Object.keys(teams).indexOf(teamId)
  return PLAYER_COLORS[idx % PLAYER_COLORS.length] ?? 'var(--color-indigo)'
}

const QUESTION_TAGS: Record<string, { label: string; tone: 'gold' | 'success' | 'impostor' }> = {
  player: { label: 'Sobre um colega', tone: 'gold' },
  free: { label: 'Sobre o time', tone: 'success' },
  freeAboutMember: { label: 'Sobre um alvo', tone: 'impostor' },
}

export function WhoKnowsRoundBadge({ game }: { game: GameState }) {
  const tag = game.currentQuestion ? QUESTION_TAGS[game.currentQuestion.type] : undefined
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <Badge tone="neutral">Rodada {game.currentRound} de {game.roundCount}</Badge>
      {tag && <Badge tone={tag.tone}>{tag.label}</Badge>}
    </div>
  )
}

export function TeamScoresRow({ game, currentPlayerId, showMembers = false }: { game: GameState; currentPlayerId?: string; showMembers?: boolean }) {
  const teams = game.teams ?? {}
  const scores = game.teamScores ?? {}
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      {Object.keys(teams).map((teamId) => {
        const members = teams[teamId] ?? []
        const isMine = currentPlayerId ? members.some((m) => m.playerId === currentPlayerId) : false
        return (
          <div
            key={teamId}
            style={{
              textAlign: 'center',
              background: 'var(--color-paper)',
              border: isMine ? '2px solid var(--color-indigo)' : '2px solid var(--color-ink)',
              borderRadius: 9,
              padding: '3px 10px',
              minWidth: 64,
            }}
          >
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, color: 'var(--color-ink)', lineHeight: 1 }}>
              {scores[teamId] ?? 0}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 9, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-ink-soft)' }}>
              {teamLabel(teamId, game.teamNames)}
            </div>
            {showMembers && members.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 5 }}>
                {members.map((m, i) => (
                  <span key={m.playerId} style={{ marginLeft: i ? -8 : 0 }} title={m.nick}>
                    <Avatar nick={m.nick} color={m.color} size={22} shadow={false} />
                  </span>
                ))}
              </div>
            )}
          </div>
        )
      })}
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

  if (showTeamIntro && teammates.length > 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', textAlign: 'center', padding: '12px 0' }}>
        <div
          style={{
            display: 'inline-flex', width: 60, height: 60, borderRadius: 16,
            border: '2.5px solid var(--color-ink)', background: 'var(--color-indigo)',
            alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)',
            transform: 'rotate(-5deg)',
          }}
        >
          <Users size={28} color="var(--color-paper)" />
        </div>
        <div>
          <h2 style={{ margin: '14px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.03em', color: 'var(--color-ink)' }}>
            Seu time
          </h2>
          {renaming ? (
            <div style={{ display: 'flex', gap: 7, alignItems: 'center', marginTop: 10 }}>
              <Input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && confirmRename()}
                placeholder={myTeamId ? teamLabel(myTeamId, game.teamNames) : ''}
                maxLength={24}
                autoFocus
                style={{ textAlign: 'center', fontSize: 15 }}
              />
              <Button variant="primary" size="sm" onClick={confirmRename} disabled={!nameInput.trim()}>
                <CheckIcon size={15} />
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={startRenaming}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8, cursor: 'pointer',
                background: 'transparent', border: 'none', padding: '4px 8px', borderRadius: 8,
              }}
            >
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--color-ink)' }}>
                {myTeamId ? teamLabel(myTeamId, game.teamNames) : ''}
              </span>
              <Pencil size={13} color="var(--color-ink-soft)" />
            </button>
          )}
          <p style={{ margin: '8px auto 0', maxWidth: 280, fontSize: 14, fontWeight: 500, color: 'var(--color-ink-soft)', lineHeight: 1.4 }}>
            Vocês vão responder junto — quanto mais parecido, mais ponto.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          {myTeam.map((p) => (
            <div key={p.playerId} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <Avatar nick={p.nick} color={p.color} size={54} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink)' }}>
                {p.nick}{p.playerId === currentPlayerId ? ' (você)' : ''}
              </span>
            </div>
          ))}
        </div>
        <Button variant="primary" size="lg" fullWidth onClick={() => setShowTeamIntro(false)}>
          Beleza, vamos lá!
        </Button>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <WhoKnowsRoundBadge game={game} />
      <TeamScoresRow game={game} currentPlayerId={currentPlayerId} showMembers />

      {alreadyAnswered ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6, padding: '10px 0' }}>
          <div
            style={{
              display: 'inline-flex', width: 60, height: 60, borderRadius: 16,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-marigold)',
              alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-hard)',
              transform: 'rotate(-5deg)', marginBottom: 6,
            }}
          >
            <CircleCheckBig size={28} color="#211B14" />
          </div>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--color-ink)' }}>
            Resposta enviada!
          </h3>
          <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500, maxWidth: 260, lineHeight: 1.4 }}>
            Esperando todo mundo responder. A revelação começa quando fechar.
          </p>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12.5, color: 'var(--color-ink)' }}>
            {game.answeredPlayerIds.length} de {everyone.length} responderam
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
            {everyone.map((p) => {
              const done = game.answeredPlayerIds.includes(p.playerId)
              return (
                <span key={p.playerId} style={{ opacity: done ? 1 : 0.4 }}>
                  <Avatar nick={p.nick} color={p.color} size={38} shadow={false} connected={done} />
                </span>
              )
            })}
          </div>
          {isHost && pendingCount > 0 && (
            <Button variant="ghost" size="sm" fullWidth onClick={onSkipPending} disabled={loading} style={{ marginTop: 8 }}>
              Pular quem não respondeu ({pendingCount} AFK)
            </Button>
          )}
        </div>
      ) : (
        <>
          <Card
            key={question?.id}
            variant="sunken"
            padding={16}
            style={{
              animation: sessionMode === 'online'
                ? 'question-pop-online 0.45s cubic-bezier(0.2,0,0.1,1)'
                : 'question-pop-local 0.2s ease-out',
            }}
          >
            {targetNick && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'var(--color-paper)', border: '2px solid var(--color-paper-3)', borderRadius: 99, padding: '5px 12px', fontSize: 12.5, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
                  <Info size={14} color="var(--color-ink-soft)" /> {targetNick} também responde sobre si
                </span>
              </div>
            )}
            <p style={{ margin: 0, fontSize: 21, fontWeight: 800, color: 'var(--color-ink)', fontFamily: 'var(--font-display)', textAlign: 'center', lineHeight: 1.15 }}>
              {questionText}
            </p>
          </Card>

          {question?.type === 'player' ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              {teammates.map((p) => (
                <button
                  key={p.playerId}
                  type="button"
                  disabled={loading}
                  onClick={() => onSend(p.playerId)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 11,
                    flex: '0 1 calc(50% - 6px)', minWidth: 130,
                    padding: '20px 10px', cursor: loading ? 'not-allowed' : 'pointer',
                    background: 'var(--color-paper)', border: '2.5px solid var(--color-ink)',
                    borderRadius: 18, boxShadow: 'var(--shadow-hard-sm)',
                  }}
                >
                  <Avatar nick={p.nick} color={p.color} size={56} />
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, color: 'var(--color-ink)' }}>{p.nick}</span>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Input
                value={teamAnswerInput}
                onChange={(e) => setTeamAnswerInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onSend(teamAnswerInput)}
                placeholder="Sua resposta..."
                maxLength={100}
                style={{ textAlign: 'center' }}
                autoFocus
              />
              <ActionBar>
                <Button variant="accent" size="lg" fullWidth onClick={() => onSend(teamAnswerInput)} disabled={loading || !teamAnswerInput.trim()}>
                  Confirmar resposta
                </Button>
              </ActionBar>
            </div>
          )}
        </>
      )}
    </div>
  )
}
