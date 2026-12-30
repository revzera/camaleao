'use client'

import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ActionBar } from '@/components/ui/action-bar'
import { DoubtHand } from '@/components/ui/doubt-hand'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import { LookAtTv, TvHold } from '@/components/game/tv-watch'
import { actMs } from '@/components/tv/top10-timing'
import { TableRing } from '@/components/table/table-ring'
import { GameCard } from '@/components/table/game-card'
import { CardText } from '@/components/table/card-text'
import { textOn } from '@/components/ui/text-on'
import type { GameState, Player, Top10Answer } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { DoubtOnPhone, useJudging } from './duvido'

export function PhaseAnswering({
  game, currentPlayerId, answerInput, setAnswerInput, onSend, onChallenge, loading, onTv = false, onSound,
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
  onSound?: (sound: GameSound) => void
}) {
  const pending = game.pendingAnswer
  const lives = game.livesByPlayer ?? {}
  const judging = useJudging(game)
  const nickOf = (id?: string | null) => game.players.find((p) => p.id === id)?.nick ?? ''
  const isMyTurn = game.currentTurnPlayerId === currentPlayerId

  // Sem prazo: dá pra duvidar enquanto houver uma resposta pendente; só acaba
  // quando o próximo jogador responder.
  const canChallenge = !!pending && pending.playerId !== currentPlayerId && (lives[currentPlayerId] ?? 0) > 0

  const author = pending && game.players.find((p) => p.id === pending.playerId)
  const said = game.answers.slice(0, pending ? -1 : undefined).reverse()
  // Duvidar é jogar a carta longe, ou dar um tapa nela. O botão faz o mesmo.
  const toss = canChallenge ? { givenTo: null, disabled: loading, onFling: onChallenge } : undefined
  const card = pending ? (
    <GameCard
      key={`${pending.playerId}-${pending.text}`}
      modeId="top10-duvido" className="toss-card doubt-card"
      label={`${pending.playerId === currentPlayerId ? 'Você' : nickOf(pending.playerId)} disse`}
    >
      {author && <span className="doubt-face"><Avatar nick={author.nick} color={author.color} size={onTv && !isMyTurn ? 88 : 56} shadow={false} disc /></span>}
      <CardText max={14}>{pending.text}</CardText>
    </GameCard>
  ) : (
    <GameCard art modeId="top10-duvido" className="toss-card">Top 10</GameCard>
  )
  const seated = Object.keys(lives).map((id) => game.players.find((p) => p.id === id)).filter((p): p is Player => !!p)

  const showChallenge = !!pending && (!onTv || canChallenge)
  const actions = (showChallenge || isMyTurn) && (
    <ActionBar>
      {showChallenge && (
        <button type="button" className="cml-btn cml-btn--doubt cml-btn--big" onClick={onChallenge} disabled={loading || !canChallenge}>
          <DoubtHand /> Duvido!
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
    return (
      <div className="phase phase--fill">
        <span className="sr-only">Fase · Respostas</span>
        <DoubtOnPhone game={game} meId={currentPlayerId} onTv />
        {isMyTurn && !!game.turnExpiresAt && !!game.answerTimeSec && (
          <AnswerCountdownBar key={game.turnExpiresAt} expiresAt={game.turnExpiresAt} totalSec={game.answerTimeSec} />
        )}
        {out ? (
          // Quem perdeu a última vida descobre pela TV.
          <TvHold on ms={actMs('doubt')}><LookAtTv>Suas vidas acabaram. Agora é só torcer.</LookAtTv></TvHold>
        ) : canChallenge ? (
          <div className={`doubt-solo ${isMyTurn ? 'is-short' : ''}`}><TableRing people={[]} height={isMyTurn ? 'clamp(230px, 36dvh, 330px)' : undefined} toss={toss}>{card}</TableRing></div>
        ) : !isMyTurn && (
          <LookAtTv>{pending ? `${pending.playerId === currentPlayerId ? 'Você' : nickOf(pending.playerId)} disse ${pending.text}` : `Vez de ${nickOf(game.currentTurnPlayerId)}`}</LookAtTv>
        )}
        {canChallenge && <p className="phase-note">Duvida? Jogue a carta longe.</p>}
        {/* Repetir não vale. O veredito que a TV ainda vai mostrar não aparece aqui. */}
        {isMyTurn && <Said answers={said} players={game.players} />}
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

      <div className="dv-ring">
        <TableRing
          people={seated}
          meId={currentPlayerId}
          height="clamp(310px, 48dvh, 470px)"
          toss={toss}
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
          {card}
        </TableRing>
        <DoubtOnPhone game={game} meId={currentPlayerId} onTv={false} onSound={onSound} />
      </div>

      {!isMyTurn && <p className="phase-status" role="status">Esperando {nickOf(game.currentTurnPlayerId)}</p>}
      {canChallenge && <p className="phase-note">Duvida? Jogue a carta longe.</p>}

      <Said answers={said} players={game.players} verdicts judging={judging} />

      {actions}
    </div>
  )
}

/** O que já saiu, na cor de quem disse. */
function Said({ answers, players, verdicts = false, judging = null }: { answers: Top10Answer[]; players: Player[]; verdicts?: boolean; /** Ordem da resposta que a cena ainda não contou. */ judging?: number | null }) {
  if (answers.length === 0) return null
  return (
    <section>
      <h3 className="cml-label">Já falaram</h3>
      <ul className="said-tags">
        {answers.map((a) => {
          const p = players.find((x) => x.id === a.playerId)
          const color = p?.color ?? '#141414'
          const known = verdicts && a.challenged && a.order !== judging
          return (
            <li key={a.order} title={a.nick} style={{ background: color, color: textOn(color) }}>
              <Avatar nick={a.nick} color={color} size={30} shadow={false} />
              <span className={known && !a.valid ? 'is-struck' : undefined}>{a.text}</span>
              {known && <b>{a.valid ? 'verdade' : 'blefe'}</b>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
