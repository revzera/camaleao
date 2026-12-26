'use client'

import { Heart, Hand } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ActionBar } from '@/components/ui/action-bar'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import { LookAtTv, TvHold } from '@/components/game/tv-watch'
import { actMs } from '@/components/tv/top10-timing'
import { TableRing } from '@/components/table/table-ring'
import { GameCard } from '@/components/table/game-card'
import { CardText } from '@/components/table/card-text'
import type { GameState, Player } from '@/components/game/game-types'

export function PhaseAnswering({
  game, currentPlayerId, answerInput, setAnswerInput, onSend, onChallenge, loading, onTv = false,
}: {
  game: GameState
  currentPlayerId: string
  answerInput: string
  setAnswerInput: (v: string) => void
  onSend: () => void
  onChallenge: () => void
  loading: boolean
  /** A TV mostra a mesa: aqui fica só responder e duvidar. */
  onTv?: boolean
}) {
  const pending = game.pendingAnswer
  const lives = game.livesByPlayer ?? {}
  const nickOf = (id?: string | null) => game.players.find((p) => p.id === id)?.nick ?? ''
  const isMyTurn = game.currentTurnPlayerId === currentPlayerId

  // Sem prazo: dá pra duvidar enquanto houver uma resposta pendente; só acaba
  // quando o próximo jogador responder.
  const canChallenge = !!pending && pending.playerId !== currentPlayerId && (lives[currentPlayerId] ?? 0) > 0

  const recentAnswers = [...game.answers].reverse().slice(0, 6)
  const seated = Object.keys(lives).map((id) => game.players.find((p) => p.id === id)).filter((p): p is Player => !!p)

  const showChallenge = !!pending && (!onTv || canChallenge)
  const actions = (showChallenge || isMyTurn) && (
    <ActionBar>
      {showChallenge && (
        <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onChallenge} disabled={loading || !canChallenge}>
          <Hand size={21} /> Duvido!
        </button>
      )}
      {isMyTurn && (
        <div style={{ display: 'flex', gap: 9, marginTop: showChallenge ? 10 : 0 }}>
          <Input
            value={answerInput}
            onChange={(e) => setAnswerInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSend()}
            placeholder="Diga um item da lista..."
            maxLength={60}
            style={{ flex: 1 }}
            autoFocus
          />
          <Button variant="accent" size="md" onClick={onSend} disabled={loading || !answerInput.trim()}>
            Enviar
          </Button>
        </div>
      )}
    </ActionBar>
  )

  if (onTv) {
    const out = currentPlayerId in lives && lives[currentPlayerId] <= 0
    const said = pending && (pending.playerId === currentPlayerId ? `Você disse ${pending.text}` : `${nickOf(pending.playerId)} disse ${pending.text}`)
    return (
      <div className="phase phase--fill">
        <span className="sr-only">Fase · Respostas</span>
        {isMyTurn && !!game.turnExpiresAt && !!game.answerTimeSec && (
          <AnswerCountdownBar key={game.turnExpiresAt} expiresAt={game.turnExpiresAt} totalSec={game.answerTimeSec} />
        )}
        {out ? (
          // Quem perdeu a última vida descobre pela TV.
          <TvHold on ms={actMs('doubt')}><LookAtTv>Suas vidas acabaram. Agora é só torcer.</LookAtTv></TvHold>
        ) : isMyTurn ? (
          <>
            {said && <p className="phase-status">{said}</p>}
            {/* Repetir não vale. O que a TV ainda vai revelar não aparece aqui. */}
            {game.answers.length > 0 && <p className="phase-note">Já falaram: {game.answers.map((a) => a.text).join(', ')}</p>}
          </>
        ) : (
          <LookAtTv>{said ?? `Vez de ${nickOf(game.currentTurnPlayerId)}`}</LookAtTv>
        )}
        {actions}
      </div>
    )
  }

  return (
    <div className="phase phase--fill">
      <span className="sr-only">Fase · Respostas</span>
      {!!game.turnExpiresAt && !!game.answerTimeSec && (
        <AnswerCountdownBar key={game.turnExpiresAt} expiresAt={game.turnExpiresAt} totalSec={game.answerTimeSec} />
      )}

      <TableRing
        people={seated}
        meId={currentPlayerId}
        height="clamp(310px, 48dvh, 470px)"
        lit={(p) => p.id === game.currentTurnPlayerId}
        faded={(p) => (lives[p.id] ?? 0) <= 0}
        badge={(p) => (
          <span className="seat-badge" aria-label={(lives[p.id] ?? 0) > 0 ? `${lives[p.id]} vidas` : 'fora'}>
            {(lives[p.id] ?? 0) <= 0 ? 'fora' : Array.from({ length: lives[p.id] }).map((_, i) => (
              <Heart key={i} size={15} fill="#fff" color="#fff" />
            ))}
          </span>
        )}
      >
        {pending ? (
          <div
            // O tapa na carta é atalho: o botão "Duvido!" embaixo faz o mesmo.
            key={`${pending.playerId}-${pending.text}`}
            className={`slap ${canChallenge ? 'slap--on' : ''}`}
            onClick={() => { if (canChallenge && !loading) onChallenge() }}
          >
            <GameCard modeId="top10-duvido" label={`${pending.playerId === currentPlayerId ? 'Você' : nickOf(pending.playerId)} disse`}>
              <CardText>{pending.text}</CardText>
            </GameCard>
          </div>
        ) : (
          <GameCard art modeId="top10-duvido" className="toss-card">Top 10</GameCard>
        )}
      </TableRing>

      {!isMyTurn && <p className="phase-status" role="status">Esperando {nickOf(game.currentTurnPlayerId)}</p>}

      {recentAnswers.length > 0 && (
        <section>
          <h3 className="cml-label">Já saíram</h3>
          <ul className="clue-grid">
            {recentAnswers.map((a) => {
              const p = game.players.find((x) => x.id === a.playerId)
              const lie = a.challenged && !a.valid
              return (
                <li key={`${a.playerId}-${a.order}`} className={`clue clue--short ${lie ? 'clue--empty' : ''}`}>
                  <span className="clue-who">
                    {p && <Avatar nick={p.nick} color={p.color} size={36} shadow={false} />}
                    <span>{a.nick}</span>
                    <b className="clue-tag">{a.challenged ? (a.valid ? 'verdade' : 'blefe') : 'aceito'}</b>
                  </span>
                  <span className={`clue-text ${lie ? 'is-struck' : ''}`} style={{ fontSize: a.text.length > 22 ? 17 : 20 }}>{a.text}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {actions}
    </div>
  )
}
