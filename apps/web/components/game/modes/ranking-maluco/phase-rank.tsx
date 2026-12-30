'use client'

import './ranking-maluco.css'
import { useEffect, useRef, useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { closeLabel, HostConfirm } from '@/components/ui/host-confirm'
import { WhoSent } from '@/components/game/shared/who-sent'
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
  if (phase === 'rankWrite') {
    return playing && !isOwner
      ? <Write key={rank.moment} {...shared} question={rank.question} saved={mine?.text ?? null} />
      : <Waiting {...shared} question={rank.question} writing />
  }
  if (phase === 'rankOrder') {
    return playing
      ? <Order key={rank.moment} {...shared} question={rank.question} saved={mine?.order ?? null} />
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
  return <WhoSent people={players.filter((p) => ids.includes(p.id))} doneIds={rank.sentIds} label="Quem já mandou" done="já mandou" />
}

/** Botão do host pra não travar em quem sumiu. */
function HostUnlock({ rank, players, isHost, loading, send, phase }: Shared & { phase: 'write' | 'order' }) {
  if (!isHost) return <p className="cml-bar-note">{rank.sentIds.length} de {senders(rank, phase).length} mandaram</p>
  if (phase === 'write' || rank.ownerSent) {
    return (
      <HostConfirm
        key={`${rank.moment}:${phase}`} label={closeLabel(senders(rank, phase).length - rank.sentIds.length)} confirm="Fechar" loading={loading}
        onConfirm={() => send({ move: phase === 'write' ? 'closeWriting' : 'close' })}
      />
    )
  }
  const owner = players.find((p) => p.id === rank.ownerId)?.nick ?? 'quem saiu'
  return <HostConfirm key={`${rank.moment}:passar`} label={`Demorou? Passar a vez de ${owner}`} confirm="Passar" loading={loading} onConfirm={() => send({ move: 'skip' })} />
}

/** Rodada escrita: cada um bota uma coisa na mesa. */
function Write(props: Shared & { question: Question; saved: string | null }) {
  const { rank, question, loading, send, onSound, onTv } = props
  const [sent, setSent] = useState<string | null>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  // O que veio do servidor chega depois, e nunca passa por cima do que a pessoa já digitou.
  const saved = sent ?? props.saved
  const writing = draft !== null || saved === null
  const text = draft ?? ''
  const ready = text.trim().length > 0 && !loading && !sending
  async function submit() {
    const wanted = text.trim()
    setSending(true)
    const ok = await send({ move: 'write', text: wanted })
    setSending(false)
    if (ok) { setSent(wanted); setDraft(null); onSound('carta') }
  }
  return (
    <form className="phase phase--fill rank-phase" onSubmit={(e) => { e.preventDefault(); if (ready && writing) submit() }}>
      <Ask {...props} question={question.text} />
      {rank.skipped && <p className="rank-notice">{skippedLine(rank.skipped)}</p>}
      {!writing ? (
        <div className="rank-mine">
          <small>Você pôs na mesa</small><strong>{saved}</strong>
          <button type="button" className="cml-btn" onClick={() => setDraft(saved)}>Trocar</button>
        </div>
      ) : (
        <>
          <p className="phase-lead">Escreva uma resposta. As de vocês viram as coisas que {props.players.find((p) => p.id === rank.ownerId)?.nick ?? 'a pessoa'} vai pôr em ordem.</p>
          <input
            className="cml-input rank-input" value={text} maxLength={RANK_TEXT_MAX} readOnly={sending} onChange={(e) => setDraft(e.target.value)}
            aria-label="Sua resposta" placeholder="Capriche na maldade" autoComplete="off" enterKeyHint="send"
          />
          {/* Junto do campo: no pé da tela, o teclado cobriria. */}
          <button type="submit" className="cml-btn cml-btn--gold cml-btn--big" disabled={!ready}>Pôr na mesa</button>
          {saved
            ? <button type="button" className="rank-back" onClick={() => setDraft(null)}>Deixar “{saved}”</button>
            : <p className="phase-note">Ninguém sabe que foi você até a revelação.</p>}
        </>
      )}
      {!writing && !onTv && <Sent {...props} phase="write" />}
      {!writing && <ActionBar><HostUnlock {...props} phase="write" /></ActionBar>}
    </form>
  )
}

/** O dono faz a ordem dele; a galera, a que acha que é a dele. */
function Order(props: Shared & { question: Question; saved: number[] | null }) {
  const { rank, players, question, loading, send, onSound, onTv, meId } = props
  const [sent, setSent] = useState<number[] | null>(null)
  const [draft, setDraft] = useState<number[] | null>(null)
  const saved = sent ?? props.saved
  const order = draft ?? saved ?? []
  const isOwner = rank.ownerId === meId
  const full = order.length === RANK_SIZE
  const done = saved !== null && saved.join() === order.join()
  const owner = players.find((p) => p.id === rank.ownerId)?.nick ?? 'quem saiu'

  function change(next: number[]) {
    onSound('tique')
    setDraft(next)
  }
  async function confirm() {
    const wanted = order
    if (await send({ move: 'order', order: wanted })) { setSent(wanted); onSound('crava') }
  }
  const place = `${order.length + 1}º`
  return (
    <div className="phase phase--fill rank-phase">
      <Ask {...props} question={question.text} />
      {rank.skipped && <p className="rank-notice">{skippedLine(rank.skipped)}</p>}
      <p className="rank-role" role="status">
        {done ? 'Mandado! Dá pra mudar até fechar.'
          : !full ? (isOwner ? `Seja sincero: o que vem em ${place}?` : `O que ${owner} põe em ${place}?`)
            : saved ? 'Você mudou. Mande de novo.' : 'Arraste pra trocar, ou mande.'}
        {saved && !done && <button type="button" className="rank-back" onClick={() => setDraft(null)}>Vale a que você mandou. Voltar pra ela</button>}
      </p>
      <OrderBoard items={rank.items} order={order} onChange={change} top={question.top} bottom={question.bottom} />
      {done && !onTv && <Sent {...props} phase="order" />}
      <ActionBar>
        {done ? <HostUnlock {...props} phase="order" /> : (
          <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading || !full} onClick={confirm}>
            {!full ? `Faltam ${RANK_SIZE - order.length}` : saved ? 'Mudar a ordem' : isOwner ? 'É essa a minha ordem' : 'Mandar palpite'}
          </button>
        )}
      </ActionBar>
    </div>
  )
}

/** Quem não tem o que fazer agora: a pessoa da berlinda na rodada escrita, ou quem só assiste. */
function Waiting(props: Shared & { question: Question; writing?: boolean }) {
  const { rank, question, meId, onTv, writing = false } = props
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
        <HostUnlock {...props} phase={phase} />
      </ActionBar>
    </div>
  )
}
