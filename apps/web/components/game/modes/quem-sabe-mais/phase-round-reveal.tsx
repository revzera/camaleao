'use client'

import './bust.css'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { Coin } from '@/components/ui/coin'
import { formatNumber, unitParts } from '@/lib/format-number'
import type { GameState } from '@/components/game/game-types'
import { TvHold } from '@/components/game/tv-watch'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { NO_SOUND, useRoundSounds } from '@/components/game/modes/quem-sabe-mais/sounds'
import { dropOrder, passesOf, qsmMoment, qsmRoundMs, qsmRoundSteps, type QsmResult } from '@/components/tv/quem-sabe-timing'

interface Props {
  game: GameState
  currentPlayerId?: string
  isHost: boolean
  onAdvance: () => unknown
  loading: boolean
  onSound?: (sound: GameSound) => void
}

/** A rodada se abre sozinha: palpites do menor pro maior, a resposta subindo por
 *  eles e, no fim, as moedas. Com a TV, a cena é nela e o celular só mostra depois. */
export function PhaseRoundReveal({ onTv = false, resumed = false, ...props }: Props & { onTv?: boolean; /** Recarregou no meio: vai direto pro resultado. */ resumed?: boolean }) {
  const [startedOnTv] = useState(onTv)
  const result = props.game.qsmCurrentRoundResult
  if (!result) return null
  if (result.answer === null) return <Closed {...props} text={result.questionText} />
  return <TvHold on={onTv && !resumed} ms={qsmRoundMs(result)}><Round {...props} result={result} answer={result.answer} still={startedOnTv || resumed} /></TvHold>
}

/** Só em partida que começou antes de a revelação andar sozinha. */
function Closed({ text, isHost, onAdvance, loading }: Props & { text: string }) {
  return (
    <div className="phase phase--fill">
      <h2 className="phase-question">{text}</h2>
      <ActionBar>
        {isHost ? <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onAdvance} disabled={loading}>Abrir os palpites</button> : <p className="cml-bar-note">Esperando o host abrir os palpites</p>}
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

function Round({ game, currentPlayerId, isHost, onAdvance, loading, result, answer, still, onSound = NO_SOUND }: Props & { result: QsmResult; answer: number; /** Já contaram a história: mostra o resultado. */ still: boolean }) {
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? 0
  const steps = qsmRoundSteps(result)
  const [now] = useSteps(steps)
  const moment = qsmMoment(result, still ? steps.length : now)
  const { landed, traveling, passed, hesitating, shown, paid } = moment
  const order = game.qsmRevealOrder ?? []
  const playersById = new Map(game.players.map((p) => [p.id, p]))
  const resultOf = new Map(result.playerResults.map((r) => [r.playerId, r]))
  const isLastRound = round >= total
  const nameOf = (p: { id: string; nick: string }) => (p.id === currentPlayerId ? 'Você' : p.nick)
  const values = [...new Set(result.playerResults.flatMap((r) => (r.guess === null ? [] : [r.guess])))].sort((a, b) => a - b)
  const money = unitParts(result.unit)
  const reached = traveling && passed > 0 ? values[passed - 1] : null
  const climbing = [...dropOrder(result), ...order.filter((id) => resultOf.get(id)?.guess == null)]
  const list = (paid ? byPlace(order, result) : climbing).filter((id) => playersById.has(id))
  // Na regra do mais perto não tem colocação: quem ganhou moeda venceu.
  const winners = new Set(paid ? result.playerResults.filter((r) => (r.place === null ? (r.coins ?? 0) > 0 : r.place === 1)).map((r) => r.playerId) : [])
  // O palpite que acabou de abrir, ou o último por onde a resposta passou.
  const spot = shown ? null : reached !== null ? climbing.find((id) => resultOf.get(id)?.guess === reached) : [...landed].at(-1)

  useRoundSounds(result, moment, passesOf(result), still, onSound)

  // Não coube tudo: a lista acompanha a carta da vez, por baixo da resposta fixa.
  const cards = useRef<HTMLUListElement>(null)
  // Rolou com o dedo: a tela é da pessoa até a próxima rodada.
  const touched = useRef(false)
  useEffect(() => {
    const stop = () => { touched.current = true }
    window.addEventListener('touchmove', stop, { passive: true })
    window.addEventListener('wheel', stop, { passive: true })
    return () => { window.removeEventListener('touchmove', stop); window.removeEventListener('wheel', stop) }
  }, [])
  useEffect(() => {
    if (still || touched.current) return
    const behavior = reducedMotion() ? 'auto' : 'smooth'
    if (paid) window.scrollTo?.({ top: 0, behavior })
    else if (spot) cards.current?.querySelector(`[data-id="${spot}"]`)?.scrollIntoView?.({ block: 'nearest', behavior })
  }, [still, paid, spot])

  return (
    <div className={`phase qsm-show ${paid ? 'is-paid' : ''}`}>
      <p className="phase-round">Rodada {round} de {total}</p>
      <h2 className="phase-question">{result.questionText}</h2>
      <div className={`answer-card qsm-climb ${shown ? 'is-open' : hesitating ? 'is-hesitating' : ''}`} key={shown ? 'answer-open' : 'answer-climb'} role="status">
        <small>{shown ? 'Resposta certa' : !traveling ? 'Abrindo os palpites' : reached !== null ? 'A resposta é pelo menos' : 'E a resposta é...'}</small>
        <p>{shown ? <>{money.before && <span>{money.before} </span>}<strong>{formatNumber(answer, result.unit)}</strong>{money.after && <span> {money.after}</span>}</> : <strong key={passed}>{reached !== null ? formatNumber(reached, result.unit) : '?'}</strong>}</p>
      </div>

      <ul ref={cards} key={paid ? 'cards-paid' : 'cards-climb'} className="clue-grid qsm-cards">
        {list.map((playerId, i) => {
          const p = playersById.get(playerId)!
          const pr = resultOf.get(playerId)
          if (pr?.guess == null) {
            return (
              <li key={playerId} className="clue clue--empty">
                <span className="clue-who"><Avatar nick={p.nick} color={p.color} size={46} shadow={false} disc /><span>{nameOf(p)}</span></span>
                <small>Sem palpite</small>
              </li>
            )
          }
          if (!landed.has(playerId)) return <li key={`${playerId}?`} data-id={playerId} className="clue clue--closed"><strong aria-label="Palpite fechado">?</strong></li>
          const bust = shown && !pr.qualified
          const isWinner = winners.has(playerId)
          const isPassed = !shown && reached !== null && pr.guess <= reached
          return (
            <li key={playerId} data-id={playerId} className={`clue ${isWinner ? `clue--best ${winners.size < 3 ? 'is-winner' : ''}` : bust ? `clue--empty ${paid ? '' : 'qsm-bust'}` : isPassed ? 'is-passed' : ''}`} style={bust ? { '--slip': `${(i % 6) * 90}ms` } as CSSProperties : undefined}>
              <span className="clue-who">
                <Avatar nick={p.nick} color={p.color} size={isWinner && winners.size < 3 ? 56 : 46} shadow={false} disc />
                <span>{nameOf(p)}</span>
                {paid && <b className="clue-coins"><span>{(pr.coins ?? 0) > 0 ? `+${pr.coins}` : (pr.coins ?? 0)}</span> <Coin size={16} /></b>}
              </span>
              <span className={`clue-number ${bust ? 'is-struck' : ''}`} style={{ '--len': formatNumber(pr.guess, result.unit).length } as CSSProperties}>{formatNumber(pr.guess, result.unit)}</span>
              {bust ? <small>Estourou</small> : shown ? <small>{answer === pr.guess ? 'Na mosca!' : isWinner ? 'Chegou mais perto' : `${pr.guess < answer ? 'Faltou' : 'Passou'} ${formatNumber(Math.abs(answer - pr.guess), result.unit)}`}</small> : null}
            </li>
          )
        })}
      </ul>

      {paid && result.bets && result.bets.length > 0 && (
        <section>
          <h3 className="cml-label">Apostas</h3>
          <ul className="tally">
            {result.bets.map((b, i) => {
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
        {!paid ? <p className="cml-bar-note">{shown ? 'Contando as moedas...' : traveling ? 'A resposta está subindo...' : 'Os palpites estão abrindo...'}</p> : isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onAdvance} disabled={loading}>{isLastRound ? 'Ver placar final' : 'Próxima rodada'}</button>
        ) : (
          <p className="cml-bar-note">{isLastRound ? 'O host vai mostrar o placar final' : 'O host chama a próxima rodada'}</p>
        )}
      </ActionBar>
    </div>
  )
}
