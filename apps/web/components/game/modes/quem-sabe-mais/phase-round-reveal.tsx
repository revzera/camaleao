'use client'

import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { Coin } from '@/components/ui/coin'
import { formatNumber } from '@/lib/format-number'
import type { GameState } from '@/components/game/game-types'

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
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const roundResult = game.qsmCurrentRoundResult
  const revealOrder = game.qsmRevealOrder ?? []
  const revealStep = game.qsmRevealStep ?? 0
  const playersById = new Map(game.players.map((p) => [p.id, p]))
  const isLastRound = round >= total
  const fullyRevealed = revealStep >= revealOrder.length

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
            {revealOrder.map((playerId, i) => {
              const p = playersById.get(playerId)
              if (!p) return null
              const pr = roundResult.playerResults.find((r) => r.playerId === playerId)
              if (i >= revealStep || !pr || pr.guess === null) {
                return <li key={playerId} className="clue clue--closed"><span>Aguardando revelação...</span></li>
              }
              const bust = !pr.qualified
              return (
                <li key={playerId} className={`clue ${pr.place === 1 ? 'clue--best' : bust ? 'clue--empty' : ''}`}>
                  <span className="clue-who">
                    <Avatar nick={p.nick} color={p.color} size={46} shadow={false} />
                    <span>{p.nick}</span>
                    <b className="clue-coins"><span>{(pr.coins ?? 0) > 0 ? `+${pr.coins}` : (pr.coins ?? 0)}</span> <Coin size={16} /></b>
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
                    <strong>{by.nick}</strong>
                    <small>apostou {b.amount} em {b.bettorId === b.targetPlayerId ? 'si' : on.nick}</small>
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
