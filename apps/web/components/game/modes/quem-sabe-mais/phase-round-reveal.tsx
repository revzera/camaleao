'use client'

import './bust.css'
import { TossCard } from '@/components/game/modes/quem-sabe-mais/toss-card'
import type { CSSProperties } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { Coin } from '@/components/ui/coin'
import { formatNumber } from '@/lib/format-number'
import type { GameState } from '@/components/game/game-types'
import { LookAtTv, TvHold } from '@/components/game/tv-watch'
import { qsmRoundMs, type QsmResult } from '@/components/tv/quem-sabe-timing'

interface Props {
  game: GameState
  currentPlayerId?: string
  isHost: boolean
  /** Devolve `false` se o servidor recusou: a carta volta pra mão. */
  onAdvance: () => unknown
  loading: boolean
}

/** Com a TV, os palpites caem na régua dela a cada toque do host. No último, a
 *  TV revela a resposta sozinha, e os celulares só mostram depois. */
export function PhaseRoundReveal({ onTv = false, ...props }: Props & { onTv?: boolean }) {
  const { game, isHost, onAdvance, loading } = props
  const result = game.qsmCurrentRoundResult
  if (result && result.answer !== null) return <TvHold on={onTv} ms={qsmRoundMs(result)}><RoundCards {...props} still={onTv} /></TvHold>
  if (!onTv) return <RoundCards {...props} />

  const order = game.qsmRevealOrder ?? []
  const step = game.qsmRevealStep ?? 0
  if (!isHost) return <div className="phase phase--fill"><LookAtTv>O host está abrindo os palpites.</LookAtTv></div>
  const last = step === order.length - 1
  const person = (id?: string) => game.players.find((p) => p.id === id) ?? { nick: 'Quem saiu', color: '#141414' }
  return (
    <div className="phase phase--fill">
      <p className="phase-round">Palpite {step + 1} de {order.length}</p>
      <TossCard key={step} person={person(order[step])} next={last ? undefined : person(order[step + 1])} hint={last ? 'Arraste a última pra TV' : 'Arraste pra jogar na TV'} disabled={loading} onToss={onAdvance} />
      <ActionBar>
        <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onAdvance} disabled={loading}>
          Revelar {person(order[step]).nick}{last && ' e a resposta'}
        </button>
      </ActionBar>
    </div>
  )
}

/** Quem pontuou vem antes de quem só ficou dentro, e quem estourou fica no fim. */
function byPlace(order: string[], result: QsmResult): string[] {
  const of = new Map(result.playerResults.map((r) => [r.playerId, r]))
  const rank = (id: string) => {
    const r = of.get(id)
    if (!r || r.guess === null) return [2, 0, 0]
    return [r.qualified ? 0 : 1, -(r.coins ?? 0), Math.abs(r.guess - result.answer!)]
  }
  return [...order].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)]
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
  })
}

function RoundCards({ game, currentPlayerId, isHost, onAdvance, loading, still = false }: Props & { /** A TV já contou: sem queda. */ still?: boolean }) {
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const roundResult = game.qsmCurrentRoundResult
  const revealOrder = game.qsmRevealOrder ?? []
  const revealStep = game.qsmRevealStep ?? 0
  const playersById = new Map(game.players.map((p) => [p.id, p]))
  const isLastRound = round >= total
  const fullyRevealed = revealStep >= revealOrder.length

  const shownOrder = fullyRevealed && roundResult && roundResult.answer !== null ? byPlace(revealOrder, roundResult) : revealOrder
  const nameOf = (p: { id: string; nick: string }) => (p.id === currentPlayerId ? 'Você' : p.nick)

  const nextLabel = !fullyRevealed
    ? `Revelar ${playersById.get(revealOrder[revealStep])?.nick ?? ''}`
    : isLastRound
    ? 'Ver placar final'
    : 'Próxima rodada'

  return (
    <div className="phase">
      <p className="phase-round">Rodada {round} de {total}</p>

      {roundResult && (
        <>
          <h2 className="phase-question">{roundResult.questionText}</h2>
          <div className={`answer-card ${fullyRevealed && roundResult.answer !== null ? 'is-open' : ''}`}>
            <small>Resposta certa</small>
            {fullyRevealed && roundResult.answer !== null ? (
              <p><strong>{formatNumber(roundResult.answer)}</strong>{roundResult.unit && <span> {roundResult.unit}</span>}</p>
            ) : (
              <p>revelando...</p>
            )}
          </div>

          <ul className="clue-grid">
            {shownOrder.map((playerId, i) => {
              const p = playersById.get(playerId)
              if (!p) return null
              const pr = roundResult.playerResults.find((r) => r.playerId === playerId)
              if (fullyRevealed && pr?.guess === null) {
                return (
                  <li key={playerId} className="clue clue--empty">
                    <span className="clue-who"><Avatar nick={p.nick} color={p.color} size={46} shadow={false} disc /><span>{nameOf(p)}</span></span>
                    <small>Sem palpite</small>
                  </li>
                )
              }
              if (i >= revealStep || !pr || pr.guess === null) {
                return <li key={playerId} className="clue clue--closed"><span>Aguardando revelação...</span></li>
              }
              const bust = fullyRevealed && !pr.qualified
              return (
                <li key={playerId} className={`clue ${pr.place === 1 ? 'clue--best' : bust ? `clue--empty ${still ? '' : 'qsm-bust'}` : ''}`} style={bust ? { '--slip': `${i * 90}ms` } as CSSProperties : undefined}>
                  <span className="clue-who">
                    <Avatar nick={p.nick} color={p.color} size={46} shadow={false} disc />
                    <span>{nameOf(p)}</span>
                    {fullyRevealed && <b className="clue-coins"><span>{(pr.coins ?? 0) > 0 ? `+${pr.coins}` : (pr.coins ?? 0)}</span> <Coin size={16} /></b>}
                  </span>
                  <span className={`clue-number ${bust ? 'is-struck' : ''}`}>{formatNumber(pr.guess)}</span>
                  {bust ? <small>Estourou</small> : fullyRevealed && roundResult.answer !== null ? (
                    <small>{roundResult.answer === pr.guess ? 'Na mosca!' : `errou por ${formatNumber(Math.abs(roundResult.answer - pr.guess))}`}</small>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </>
      )}

      {isLastRound && fullyRevealed && roundResult?.bets && (
        <section>
          <h3 className="cml-label">Apostas</h3>
          <ul className="tally">
            {roundResult.bets.map((b, i) => {
              const by = playersById.get(b.bettorId)
              const on = playersById.get(b.targetPlayerId)
              if (!by || !on) return null
              return (
                <li key={i} className={b.correct ? 'is-culprit' : undefined}>
                  <Avatar nick={by.nick} color={by.color} size={46} shadow={false} />
                  <span className="tally-name">
                    <strong>{nameOf(by)}</strong>
                    <small>apostou {b.amount} em {b.bettorId === b.targetPlayerId ? 'si' : on.id === currentPlayerId ? 'você' : on.nick}</small>
                  </span>
                  <span className="tally-score">{b.correct ? `+${b.amount}` : `−${b.amount}`}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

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
