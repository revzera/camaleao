'use client'

import './ranking-maluco.css'
import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { LookAtTv, TvHold } from '@/components/game/tv-watch'
import { RANK_ROUND_MS } from '@/components/tv/ranking-maluco-timing'
import type { Player } from '@/components/game/game-types'
import type { RankPrivate, RankState } from '@/lib/game/modes/ranking-maluco'
import { RANK_SIZE, RANK_TEXT_MAX } from '@/lib/game/modes/ranking-maluco-rules'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { Ask } from './ask'
import { skippedLine } from './lines'
import { OrderBoard } from './order-board'
import { RankRoundReveal } from './round-reveal'
import { useMyRank } from './use-my-rank'

type Move = { move: 'closeWriting' | 'close' | 'skip' | 'next' } | { move: 'write'; text: string } | { move: 'order'; order: number[] }
export type SendRank = (move: Move) => Promise<boolean>
type Question = NonNullable<RankState['question']>

interface Shared {
  rank: RankState
  players: Player[]
  meId: string
  isHost: boolean
  loading: boolean
  send: SendRank
  onTv: boolean
  onSound: (sound: GameSound) => void
}

/** Todas as fases do Ranking Maluco antes do resultado final. */
export function PhaseRank({ gameId, phase, rank, players, currentPlayerId, isHost, loading, onMove, onSound, preview, onTv = false }: {
  gameId: string
  phase: string
  rank: RankState
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: (move: Move & { moment: string }) => Promise<boolean>
  onSound: (sound: GameSound) => void
  preview?: RankPrivate
  onTv?: boolean
}) {
  const mine = useMyRank(gameId, rank.moment, phase, preview)
  // O momento vai junto: um toque atrasado não vale na rodada seguinte.
  const shared: Shared = { rank, players, meId: currentPlayerId, isHost, loading, onTv, onSound, send: (move) => onMove({ ...move, moment: rank.moment }) }
  useSentSound(rank, phase, onSound)

  if (phase === 'roundReveal' && rank.lastRound) {
    return (
      <TvHold key={rank.round} on={onTv} ms={RANK_ROUND_MS}>
        <RankRoundReveal {...shared} round={rank.lastRound} settled={onTv} />
      </TvHold>
    )
  }
  if (!rank.question) return null
  const playing = rank.activePlayerIds.includes(currentPlayerId)
  const isOwner = rank.ownerId === currentPlayerId
  // Remonta quando chega o que a pessoa já tinha mandado (ela pode ter recarregado a página).
  const key = `${rank.moment}:${mine ? 1 : 0}`
  const busy = loading || !mine
  if (phase === 'rankWrite') {
    return playing && !isOwner
      ? <Write key={key} {...shared} loading={busy} question={rank.question} saved={mine?.text ?? null} />
      : <Waiting {...shared} question={rank.question} writing />
  }
  if (phase === 'rankOrder') {
    return playing
      ? <Order key={key} {...shared} loading={busy} question={rank.question} saved={mine?.order ?? null} />
      : <Waiting {...shared} question={rank.question} />
  }
  return null
}

/** Um som baixinho cada vez que alguém manda. */
function useSentSound(rank: RankState, phase: string, onSound: (sound: GameSound) => void) {
  const stamp = `${rank.moment}|${phase}`
  const last = useRef({ stamp, count: rank.sentIds.length })
  const count = rank.sentIds.length
  useEffect(() => {
    if (last.current.stamp === stamp && count > last.current.count) onSound('voto')
    last.current = { stamp, count }
  }, [stamp, count, onSound])
}

const senders = (rank: RankState, phase: 'write' | 'order') => rank.activePlayerIds.filter((id) => phase === 'order' || id !== rank.ownerId)

/** Quem já mandou. */
function Sent({ rank, players, phase }: Pick<Shared, 'rank' | 'players'> & { phase: 'write' | 'order' }) {
  const ids = senders(rank, phase)
  return (
    <ul className="rank-people" aria-label="Quem já mandou">
      {players.filter((p) => ids.includes(p.id)).map((p) => {
        const done = rank.sentIds.includes(p.id)
        return (
          <li key={p.id} className={done ? 'is-done' : undefined}>
            <span><Avatar nick={p.nick} color={p.color} size={42} disc />{done && <i className="seat-check"><Check size={13} strokeWidth={4} aria-label="já mandou" /></i>}</span>
            <b>{p.nick}</b>
          </li>
        )
      })}
    </ul>
  )
}

/** Botões do host pra não travar em quem sumiu. */
function HostUnlock({ rank, players, isHost, loading, send, phase }: Shared & { phase: 'write' | 'order' }) {
  const [sure, setSure] = useState(false)
  if (!isHost) return null
  const missing = senders(rank, phase).length - rank.sentIds.length
  if (phase === 'write' || rank.ownerSent) {
    return (
      <button type="button" className="cml-btn cml-btn--ghost rank-host" disabled={loading} onClick={() => send({ move: phase === 'write' ? 'closeWriting' : 'close' })}>
        Fechar sem esperar ({missing === 1 ? 'falta 1' : `faltam ${missing}`})
      </button>
    )
  }
  const owner = players.find((p) => p.id === rank.ownerId)?.nick ?? 'quem saiu'
  return sure ? (
    <div className="rank-actions">
      <button type="button" className="cml-btn cml-btn--ghost" onClick={() => setSure(false)}>Esperar</button>
      <button type="button" className="cml-btn cml-btn--accent" disabled={loading} onClick={() => send({ move: 'skip' })}>Passar mesmo</button>
    </div>
  ) : <button type="button" className="cml-btn cml-btn--ghost rank-host" onClick={() => setSure(true)}>Demorou? Passar a vez de {owner}</button>
}

/** Rodada escrita: cada um bota uma coisa na mesa. */
function Write(props: Shared & { question: Question; saved: string | null }) {
  const { rank, question, loading, send, onSound, onTv, meId } = props
  const [saved, setSaved] = useState(props.saved)
  const [editing, setEditing] = useState(props.saved === null)
  const [text, setText] = useState(props.saved ?? '')
  const ready = text.trim().length > 0 && !loading
  async function submit() {
    const wanted = text.trim()
    if (await send({ move: 'write', text: wanted })) { setSaved(wanted); setText(wanted); setEditing(false); onSound('carta') }
  }
  const done = !editing && saved !== null
  return (
    <form className="phase phase--fill rank-phase" onSubmit={(e) => { e.preventDefault(); if (ready && !done) submit() }}>
      <Ask {...props} question={question.text} />
      {rank.skipped && <p className="rank-notice">{skippedLine(rank.skipped)}</p>}
      {done ? (
        <div className="rank-mine"><small>Você pôs na mesa</small><strong>{saved}</strong></div>
      ) : (
        <>
          <p className="phase-lead">Escreva uma resposta. As de vocês viram as coisas que {rank.ownerId === meId ? 'você' : 'a pessoa'} vai pôr em ordem.</p>
          <input
            className="cml-input rank-input" value={text} maxLength={RANK_TEXT_MAX} onChange={(e) => setText(e.target.value)}
            aria-label="Sua resposta" placeholder="Capriche na maldade" autoComplete="off" enterKeyHint="send"
          />
          <p className="phase-note">Ninguém sabe que foi você até a revelação.</p>
        </>
      )}
      {done && !onTv && <Sent {...props} phase="write" />}
      <ActionBar>
        {done
          ? <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={() => setEditing(true)}>Trocar a minha</button>
          : <button type="submit" className="cml-btn cml-btn--gold cml-btn--big" disabled={!ready}>Pôr na mesa</button>}
        {done && <HostUnlock {...props} phase="write" />}
      </ActionBar>
    </form>
  )
}

/** O dono faz a ordem dele; a galera, a que acha que é a dele. */
function Order(props: Shared & { question: Question; saved: number[] | null }) {
  const { rank, players, question, loading, send, onSound, onTv, meId } = props
  const [saved, setSaved] = useState(props.saved)
  const [order, setOrder] = useState<number[]>(props.saved ?? [])
  const isOwner = rank.ownerId === meId
  const full = order.length === RANK_SIZE
  const sent = saved !== null && saved.join() === order.join()
  const owner = players.find((p) => p.id === rank.ownerId)?.nick ?? 'quem saiu'

  function change(next: number[]) {
    onSound('tique')
    setOrder(next)
  }
  async function confirm() {
    const wanted = order
    if (await send({ move: 'order', order: wanted })) { setSaved(wanted); onSound('crava') }
  }
  return (
    <div className="phase phase--fill rank-phase">
      <Ask {...props} question={question.text} />
      {rank.skipped && <p className="rank-notice">{skippedLine(rank.skipped)}</p>}
      <p className="rank-role">{isOwner ? 'Seja sincero: qual é a sua ordem?' : `Que ordem ${owner} faria?`}</p>
      <OrderBoard items={rank.items} order={order} onChange={change} top={question.top} bottom={question.bottom} />
      {sent && !onTv && <Sent {...props} phase="order" />}
      <ActionBar>
        <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading || !full || sent} onClick={confirm}>
          {sent ? <><Check size={21} strokeWidth={3.4} /> Mandado</> : !full ? `Faltam ${RANK_SIZE - order.length}` : saved ? 'Mudar a ordem' : isOwner ? 'É essa a minha ordem' : 'Mandar palpite'}
        </button>
        {sent && <HostUnlock {...props} phase="order" />}
      </ActionBar>
    </div>
  )
}

/** Quem não tem o que fazer agora: a pessoa da berlinda na rodada escrita, ou quem só assiste. */
function Waiting(props: Shared & { question: Question; writing?: boolean }) {
  const { rank, question, meId, onTv, writing = false, isHost } = props
  const phase = writing ? 'write' : 'order'
  const isOwner = rank.ownerId === meId
  return (
    <div className="phase phase--fill rank-phase">
      <Ask {...props} question={question.text} />
      {rank.skipped && <p className="rank-notice">{skippedLine(rank.skipped)}</p>}
      {onTv && !isOwner ? <LookAtTv>A galera está {writing ? 'escrevendo' : 'pondo em ordem'}.</LookAtTv> : (
        <div className="rank-wait" role="status">
          <h2 className="phase-title">{isOwner ? 'Estão falando de você' : writing ? 'A galera está escrevendo' : 'A galera está pondo em ordem'}</h2>
          {isOwner && <p className="phase-lead">Cada um está escrevendo uma resposta. Daqui a pouco você põe todas em ordem.</p>}
        </div>
      )}
      {!onTv && <Sent {...props} phase={phase} />}
      <ActionBar>
        {isHost ? <HostUnlock {...props} phase={phase} /> : <p className="cml-bar-note">{rank.sentIds.length} de {senders(rank, phase).length} mandaram</p>}
      </ActionBar>
    </div>
  )
}
