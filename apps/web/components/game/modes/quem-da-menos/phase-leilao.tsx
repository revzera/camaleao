'use client'

import './quem-da-menos.css'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Ear, Shuffle } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { HostConfirm } from '@/components/ui/host-confirm'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import { LookAtTv } from '@/components/game/tv-watch'
import type { Player } from '@/components/game/game-types'
import type { LeilaoState } from '@/lib/game/modes/quem-da-menos'
import { LEILAO_BID_SEC, LEILAO_MAX_BID, LEILAO_TEAMS, other, type LeilaoResult, type Side } from '@/lib/game/modes/quem-da-menos-rules'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import { bidLine, clues, howLine, pointLine, shoutLine } from './lines'
import { useMyLeilao } from './use-my-leilao'
import { CluePips, teamStyle, WordSlots } from './word-slots'

type Move = { move: 'shuffle' | 'pivot' | 'begin' | 'doubt' | 'hit' | 'miss' | 'next' } | { move: 'swap'; to: Side } | { move: 'bid'; n: number } | { move: 'fix'; won: Side }

interface Shared {
  leilao: LeilaoState
  players: Player[]
  meId: string
  /** Meu time. null = só assistindo. */
  mySide: Side | null
  pivot: boolean
  isHost: boolean
  loading: boolean
  onTv: boolean
  words: string[] | null
  send: (move: Move) => Promise<boolean>
  nick: (id: string) => string
}

/** Todas as fases do Quem Dá Menos antes do resultado final. */
export function PhaseLeilao({ gameId, phase, leilao, expiresAt, players, currentPlayerId, isHost, loading, onMove, onSound, preview, onTv = false }: {
  gameId: string
  phase: string
  leilao: LeilaoState
  expiresAt: number | null
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: (move: Move & { moment: string }) => Promise<boolean>
  onSound: (sound: GameSound) => void
  preview?: string[]
  onTv?: boolean
}) {
  const nick = (id: string) => (id === currentPlayerId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Quem saiu')
  const mySide = leilao.teams[0].playerIds.includes(currentPlayerId) ? 0 : leilao.teams[1].playerIds.includes(currentPlayerId) ? 1 : null
  const pivot = leilao.teams.some((t) => t.pivotId === currentPlayerId)
  const words = useMyLeilao(gameId, leilao.moment.split('.')[0], pivot || mySide === null || phase === 'leilaoTeams', preview)
  const shared: Shared = { leilao, players, meId: currentPlayerId, mySide, pivot, isHost, loading, onTv, words, nick, send: (move) => onMove({ ...move, moment: leilao.moment }) }
  useLeilaoSounds(phase, leilao, onSound)
  const last = phase === 'roundReveal' ? leilao.history.at(-1) : undefined
  if (phase === 'leilaoTeams') return <Teams {...shared} />
  return (
    <>
      <div className="phase phase--fill lei-phase">
        <TeamBar {...shared} />
        {phase === 'leilaoBid' && <Bidding {...shared} expiresAt={expiresAt} />}
        {phase === 'leilaoClue' && leilao.playing && <Clues {...shared} playing={leilao.playing} expiresAt={expiresAt} />}
        {last && <Result key={`result${leilao.wordNo}`} {...shared} last={last} />}
      </div>
      {last && <Shout key={`shout${leilao.wordNo}`} last={last} nick={nick} player={players.find((p) => p.id === last.pivotId)} />}
    </>
  )
}

/** Os mesmos sons no celular e na TV. */
export function useLeilaoSounds(phase: string, leilao: LeilaoState, onSound: (sound: GameSound) => void, resumed = false) {
  const { bids, playing, history } = leilao
  const doubted = bids.at(-1)?.n === null
  const hit = history.at(-1)?.hitAt != null
  const key = `${phase}.${bids.length}.${playing?.clue ?? 0}.${history.length}`
  const before = useRef(resumed ? key : '')
  useEffect(() => {
    if (before.current === key) return
    before.current = key
    if (phase === 'leilaoBid') onSound(bids.length ? 'voto' : 'carta')
    else if (phase === 'leilaoClue') onSound((playing?.clue ?? 1) > 1 ? 'tique' : doubted ? 'patada' : 'suspense')
    else if (phase === 'roundReveal') onSound(hit ? 'premio' : 'queda')
  }, [key, phase, bids.length, playing?.clue, doubted, hit, onSound])
}

const teamName = (side: Side) => `time ${LEILAO_TEAMS[side].name}`
const hostOf = (players: Player[]) => players.find((p) => p.isHost)?.nick ?? 'O host'

function Teams({ leilao, players, meId, mySide, pivot, isHost, loading, send, nick }: Shared) {
  const small = mySide !== null && leilao.teams[mySide].playerIds.length <= 2
  return (
    <div className="phase phase--fill lei-phase">
      <h2 className="phase-title">Quem vai ser o pivô?</h2>
      <p className="phase-lead">O pivô não vê as palavras. É quem escuta as dicas e adivinha.</p>
      <div className="lei-teams">
        {([0, 1] as const).map((side) => {
          const team = leilao.teams[side]
          const rest = team.playerIds.filter((id) => id !== team.pivotId)
          return (
            <section key={side} style={teamStyle(side)} aria-label={`Time ${LEILAO_TEAMS[side].name}`}>
              <h3>{LEILAO_TEAMS[side].name}</h3>
              <Person id={team.pivotId} players={players} nick={nick} size={92} tag="Pivô" />
              <ul>{rest.map((id) => <li key={id}><Person id={id} players={players} nick={nick} size={40} /></li>)}</ul>
            </section>
          )
        })}
      </div>
      {mySide !== null && (
        <div className="lei-pick">
          <button type="button" className="cml-btn cml-btn--ghost" disabled={loading || pivot} onClick={() => send({ move: 'pivot' })}><Ear size={19} aria-hidden /> {pivot ? 'Você é o pivô' : 'Quero ser o pivô'}</button>
          <button type="button" className="cml-btn cml-btn--ghost" disabled={loading || small} onClick={() => send({ move: 'swap', to: other(mySide) })}><ArrowLeftRight size={19} aria-hidden /> Trocar de time</button>
        </div>
      )}
      <ActionBar>
        {isHost
          ? <div className="lei-host"><button type="button" className="cml-btn cml-btn--ghost" aria-label="Embaralhar os times" disabled={loading} onClick={() => send({ move: 'shuffle' })}><Shuffle size={22} aria-hidden /></button><button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => send({ move: 'begin' })}>Começar</button></div>
          : <p className="cml-bar-note">{hostOf(players.filter((p) => p.id !== meId))} começa quando os times estiverem prontos</p>}
      </ActionBar>
    </div>
  )
}

function Person({ id, players, nick, size, tag }: { id: string; players: Player[]; nick: Shared['nick']; size: number; tag?: string }) {
  const p = players.find((x) => x.id === id)
  return <span className={`lei-person ${tag ? 'is-pivot' : ''}`}>{p && <Avatar nick={p.nick} color={p.color} size={size} shadow={false} disc />}<span>{tag && <small>{tag}</small>}{nick(id)}</span></span>
}

/** Placar dos dois times, com o pivô de cada um. */
function TeamBar({ leilao, players, mySide, nick }: Shared) {
  const active = leilao.playing?.side ?? leilao.turn
  return (
    <div className="lei-bar">
      {([0, 1] as const).map((side) => {
        const p = players.find((x) => x.id === leilao.teams[side].pivotId)
        return (
          <div key={side} className={active === side ? 'is-active' : undefined} style={teamStyle(side)}>
            {p && <Avatar nick={p.nick} color={p.color} size={38} shadow={false} disc />}
            <span><b>{side === mySide ? 'Seu time' : LEILAO_TEAMS[side].name}</b>Pivô: {nick(leilao.teams[side].pivotId)}</span>
            <strong key={leilao.scores[side]}>{leilao.scores[side]}</strong>
          </div>
        )
      })}
    </div>
  )
}

function Bubbles({ leilao, players, count }: Pick<Shared, 'leilao' | 'players'> & { count: number }) {
  const from = Math.max(0, leilao.bids.length - count)
  return (
    <ul className="lei-bids" aria-live="polite">
      {leilao.bids.slice(from).map((bid, i) => {
        const p = players.find((x) => x.id === bid.playerId)
        return <li key={from + i} className={`${bid.side === 1 ? 'is-right' : ''} ${bid.n === null ? 'is-doubt' : ''}`} style={teamStyle(bid.side)}>{p && <Avatar nick={p.nick} color={p.color} size={34} shadow={false} disc />}{bidLine(bid)}</li>
      })}
    </ul>
  )
}

function Bidding({ leilao, players, mySide, pivot, words, loading, send, nick, expiresAt }: Shared & { expiresAt: number | null }) {
  const turn = leilao.turn ?? 0
  const mine = turn === mySide && !pivot
  const word = words?.[leilao.history.length]
  const [sent, setSent] = useState<string | null>(null)
  const busy = loading || sent === leilao.moment
  async function play(move: Move) {
    const { moment } = leilao
    setSent(moment)
    if (!(await send(move))) setSent((s) => (s === moment ? null : s))
  }
  const title = pivot ? 'Você só escuta' : mine ? `Em quantas dicas ${nick(leilao.teams[turn].pivotId)} acerta?` : `O ${teamName(turn)} está combinando`
  return (
    <>
      {word ? <WordCard word={word} no={leilao.wordNo} /> : <Blind no={leilao.wordNo} pivot={pivot} />}
      <Bubbles leilao={leilao} players={players} count={2} />
      {expiresAt && <AnswerCountdownBar key={expiresAt} expiresAt={expiresAt} totalSec={LEILAO_BID_SEC} />}
      <h2 className="phase-title lei-ask">{title}</h2>
      {pivot && <p className="phase-note">Seu time está negociando. Quando for a vez de vocês, ouça as dicas e chute em voz alta.</p>}
      {!pivot && !mine && <p className="phase-note">{leilao.top ? 'Se eles duvidarem, vocês jogam.' : 'Eles abrem esta palavra.'}</p>}
      <div className="lei-end"><WordSlots words={words} history={leilao.history} now={leilao.history.length} /></div>
      {mine && (
        <ActionBar>
          <div className="lei-nums" role="group" aria-label="Número de dicas">
            {Array.from({ length: LEILAO_MAX_BID }, (_, i) => LEILAO_MAX_BID - i).map((n) => (
              <button key={n} type="button" aria-label={clues(n)} disabled={busy || (leilao.top !== null && n >= leilao.top)} onClick={() => play({ move: 'bid', n })}>{n}</button>
            ))}
          </div>
          {leilao.top !== null && <button type="button" className="cml-btn lei-doubt" disabled={busy} onClick={() => play({ move: 'doubt' })}>Duvido! Façam com {leilao.top}</button>}
        </ActionBar>
      )}
    </>
  )
}

const WordCard = ({ word, no, children }: { word: string; no: number; children?: React.ReactNode }) => (
  <div className="lei-word" key={word}><small>Palavra {no}</small><strong className={word.length > 10 ? 'is-long' : undefined}>{word}</strong>{children}</div>
)
const Blind = ({ no, pivot }: { no: number; pivot: boolean }) => (
  <div className="lei-word is-blind"><small>Palavra {no}</small><strong>?</strong>{pivot && <em>Você não pode ver</em>}</div>
)

function Clues({ leilao, mySide, pivot, words, loading, send, nick, expiresAt, playing, onTv }: Shared & { playing: NonNullable<LeilaoState['playing']>; expiresAt: number | null }) {
  // O prazo já vem acertado com o relógio deste celular; `startsAt` não.
  const startsAt = playing.clue === 1 && expiresAt ? expiresAt - leilao.clueSec * 1000 : null
  const intro = useSecondsLeft(startsAt)
  const ours = playing.side === mySide
  const guess = pivot && ours
  const word = words?.[leilao.history.length]
  const name = nick(playing.pivotId)
  const doubt = leilao.bids.at(-1)
  if (startsAt && (intro === null || intro > 0)) {
    return (
      <div className="lei-intro" role="status" style={teamStyle(playing.side)}>
        {doubt?.n === null && <b className="lei-stamp">Duvido!</b>}
        <strong>{playing.of}</strong><span>{playing.of === 1 ? 'dica' : 'dicas'}</span>
        <p>{guess ? 'Prepare o ouvido, você vai chutar!' : ours ? `Olhem pra ${name} e guardem a palavra` : `Agora é com o ${teamName(playing.side)}`}</p>
      </div>
    )
  }
  const act = !pivot && ours
  const lastClue = playing.clue >= playing.of
  return (
    <>
      {word ? <WordCard word={word} no={leilao.wordNo}>{act && <em>{name} não pode ver</em>}</WordCard> : <Blind no={leilao.wordNo} pivot={pivot} />}
      <CluePips clue={playing.clue} of={playing.of} />
      {expiresAt && <AnswerCountdownBar key={expiresAt} expiresAt={expiresAt} totalSec={leilao.clueSec} />}
      <h2 className="phase-title lei-ask">{guess ? 'Escute e chute!' : act ? `Fale uma dica pra ${name}` : `${name} está adivinhando`}</h2>
      <p className="phase-note">{guess ? 'Um chute por dica, em voz alta. Seu time marca se você acertou.' : act ? 'Em voz alta, uma palavra só. Não vale pedaço da palavra nem tradução.' : 'Só escutem. Dica com mais de uma palavra não vale!'}</p>
      {onTv && !act && !guess && <LookAtTv>O tempo e as dicas estão lá.</LookAtTv>}
      {act && (
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => send({ move: 'hit' })}>Acertou!</button>
          <button type="button" className="cml-btn cml-btn--ghost" disabled={loading} onClick={() => send({ move: 'miss' })}>{lastClue ? 'Errou, acabaram as dicas' : 'Errou, próxima dica'}</button>
        </ActionBar>
      )}
    </>
  )
}

/** Toma a tela na cor de quem fez o ponto, e some sozinho. */
function Shout({ last, nick, player }: { last: LeilaoResult; nick: Shared['nick']; player?: Player }) {
  return (
    <div className={`lei-shout ${last.hitAt === null ? 'is-miss' : ''}`} role="status" style={teamStyle(last.won)}>
      {player && <Avatar nick={player.nick} color={player.color} size={170} shadow={false} disc />}
      <strong>{shoutLine(last, nick)}</strong><p>{pointLine(last)}</p>
    </div>
  )
}

const GUARD_MS = 2600
function Result({ leilao, players, isHost, loading, send, last, words, nick }: Shared & { last: LeilaoResult }) {
  const [settled, setSettled] = useState(false)
  useEffect(() => { const t = setTimeout(() => setSettled(true), GUARD_MS); return () => clearTimeout(t) }, [])
  const against = other(last.won)
  return (
    <>
      <div className="lei-word is-won" style={teamStyle(last.won)}><small>Palavra {leilao.wordNo}</small><strong className={last.word.length > 10 ? 'is-long' : undefined}>{last.word}</strong><em>{pointLine(last)}</em></div>
      <h2 className="phase-title lei-ask">{shoutLine(last, nick)}</h2>
      <p className="phase-note">{howLine(last)}</p>
      <WordSlots words={words} history={leilao.history} now={null} />
      {isHost && settled && <HostConfirm key={last.won} label="Marcaram errado" confirm={`Dar pro ${LEILAO_TEAMS[against].name}`} loading={loading} onConfirm={() => send({ move: 'fix', won: against })} />}
      <ActionBar>
        {isHost
          ? <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading || !settled} onClick={() => send({ move: 'next' })}>{leilao.over ? 'Ver quem ganhou' : 'Próxima palavra'}</button>
          : <p className="cml-bar-note">{hostOf(players)} {leilao.over ? 'vai mostrar quem ganhou' : 'chama a próxima palavra'}</p>}
      </ActionBar>
    </>
  )
}
