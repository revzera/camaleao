'use client'

import './stop.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { AnswerCountdownBar } from '@/components/game/shared/answer-countdown-bar'
import { LookAtTv } from '@/components/game/tv-watch'
import { whoStyle } from '@/components/tv/tv-person'
import type { Player } from '@/components/game/game-types'
import type { StopPrivate, StopState } from '@/lib/game/modes/stop'
import { cleanText, fitsLetter, groupRows, isFull, STOP_ANSWER_MAX, STOP_COLLECT_MS, strikesNeeded, themeEmoji } from '@/lib/game/modes/stop-rules'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { answerNote, stoppedLine } from './lines'
import { RollingLetter, useDraw } from './letter'
import { StopScoreboard } from './scoreboard'
import { useMyStop } from './use-my-stop'

type Move = { move: 'draw' | 'nextTheme' | 'next' } | { move: 'stop'; answers: string[] } | { move: 'strike'; target: string; on: boolean }

interface Shared {
  stop: StopState
  players: Player[]
  meId: string
  isHost: boolean
  loading: boolean
  onTv: boolean
  onSound: (sound: GameSound) => void
  send: (move: Move) => Promise<boolean>
  nick: (id: string) => string
}

/** Todas as fases do Stop antes do resultado final. */
export function PhaseStop({ gameId, phase, stop, expiresAt, players, currentPlayerId, isHost, loading, onMove, onSound, preview, onTv = false }: {
  gameId: string
  phase: string
  stop: StopState
  expiresAt: number | null
  players: Player[]
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: (move: Move & { moment: string }) => Promise<boolean>
  onSound: (sound: GameSound) => void
  preview?: StopPrivate
  onTv?: boolean
}) {
  const nick = (id: string) => (id === currentPlayerId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Quem saiu')
  const shared: Shared = { stop, players, meId: currentPlayerId, isHost, loading, onTv, onSound, nick, send: (move) => onMove({ ...move, moment: stop.moment }) }
  const playing = stop.activePlayerIds.includes(currentPlayerId)
  const halted = phase === 'stopCollect' || (phase === 'stopCheck' && stop.check?.theme === 0)
  return (
    <>
      {phase === 'stopReady' && <Ready {...shared} />}
      {(phase === 'stopWrite' || phase === 'stopCollect') && stop.letter && (playing
        // A mesma tela nas duas fases: o que está escrito só sai dela depois de entregue.
        ? <Write key={`write${stop.round}`} {...shared} gameId={gameId} letter={stop.letter} expiresAt={expiresAt} writing={phase === 'stopWrite'} preview={preview} />
        : <Watching {...shared} />)}
      {phase === 'stopCheck' && stop.check && <Check {...shared} check={stop.check} />}
      {phase === 'roundReveal' && stop.lastRound && <RoundScore key={`roundscore${stop.round}`} {...shared} last={stop.lastRound} />}
      {halted && <Halt key={`halt${stop.round}`} by={players.find((p) => p.id === stop.stoppedBy)} line={stoppedLine(stop, nick)} onSound={onSound} />}
    </>
  )
}

function Ready({ stop, players, isHost, loading, send }: Shared) {
  const host = players.find((p) => p.isHost)?.nick ?? 'O host'
  return (
    <div className="phase phase--fill stop-phase">
      <h2 className="phase-title">Preparados?</h2>
      <p className="phase-lead">Letra {stop.round} de {stop.totalRounds}. São {stop.themes.length} temas e {stop.timeSec} segundos.</p>
      <ul className="stop-grid">
        {stop.themes.map((theme) => <li key={theme} className="stop-card"><b>{theme}</b><i aria-hidden>{themeEmoji(theme)}</i></li>)}
      </ul>
      <ActionBar>
        {isHost
          ? <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => send({ move: 'draw' })}>Sortear a letra</button>
          : <p className="cml-bar-note">{host} vai sortear a letra</p>}
      </ActionBar>
    </div>
  )
}

const SAVE_EVERY_MS = 1500
const HAND_IN_RETRY_MS = 400

/** Guarda sem mexer nos botões da tela. Recusa do servidor (rodada que já passou) não adianta repetir. */
async function deliver(gameId: string, body: string, { timeoutMs = 6000, keepalive = false } = {}) {
  const res = await fetch(`/api/games/${gameId}/stop`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive, signal: AbortSignal.timeout(timeoutMs) }).catch(() => null)
  return !!res && (res.ok || res.status === 400)
}

function Write({ stop, gameId, letter, expiresAt, writing, preview, players, onTv, loading, send, onSound, meId }: Shared & {
  gameId: string; letter: string; expiresAt: number | null; writing: boolean; preview?: StopPrivate
}) {
  const saved = useMyStop(gameId, stop.round, preview)
  const [draft, setDraft] = useState<Record<number, string>>({})
  const fields = useRef<(HTMLInputElement | null)[]>([])
  const answers = stop.themes.map((_, i) => draft[i] ?? saved?.[i] ?? '')
  const { drawing, unsure, startsAt } = useDraw(writing ? expiresAt : null, stop.timeSec)
  const texts = JSON.stringify(answers.map(cleanText))
  const [typing, setTyping] = useState(false)

  // Só depois de saber o que já estava guardado: uma página recém-aberta
  // mandaria os outros campos em branco por cima.
  const known = saved !== null
  const latest = useRef<string | null>(null)
  const typed = Object.keys(draft).length > 0
  useEffect(() => { latest.current = typed ? texts : null }, [typed, texts])

  // Vai guardando enquanto a pessoa escreve, mesmo sem pausa, e ao sair da tela.
  useEffect(() => {
    if (!writing || !known || preview) return
    let sent: string | null = null
    let busy = false
    const save = async (leaving: boolean) => {
      const now = latest.current
      if (now === null || now === sent || (busy && !leaving)) return
      busy = true
      if (await deliver(gameId, `{"move":"fill","moment":${JSON.stringify(stop.moment)},"answers":${now}}`, { keepalive: leaving })) sent = now
      busy = false
    }
    const id = setInterval(() => save(false), SAVE_EVERY_MS)
    const leave = () => { if (document.hidden) save(true) }
    const close = () => save(true)
    document.addEventListener('visibilitychange', leave)
    window.addEventListener('pagehide', close)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', leave); window.removeEventListener('pagehide', close) }
  }, [writing, known, preview, gameId, stop.moment])

  // STOP: entrega o que está na tela, tentando até o prazo acabar.
  useEffect(() => {
    if (writing || !known || preview) return
    const until = Date.now() + STOP_COLLECT_MS
    let timer: ReturnType<typeof setTimeout>
    let done = false
    const hand = async () => {
      const ok = await deliver(gameId, `{"move":"hand","moment":${JSON.stringify(stop.moment)},"answers":${texts}}`, { timeoutMs: 1300 })
      if (!ok && !done && Date.now() < until) timer = setTimeout(hand, HAND_IN_RETRY_MS)
    }
    fields.current.forEach((f) => f?.blur())
    hand()
    return () => { done = true; clearTimeout(timer) }
  }, [writing, known, preview, gameId, texts, stop.moment])

  const onLand = useCallback(() => onSound('crava'), [onSound])
  const missing = answers.filter((a) => !fitsLetter(a, letter)).length
  const full = isFull(answers, letter)
  /** Enter pula pro próximo que falta. Sem nenhum, fecha o teclado e mostra o STOP. */
  function advance(from: number) {
    const order = [...answers.keys()].map((i) => (from + 1 + i) % answers.length)
    const next = order.find((i) => !fitsLetter(answers[i], letter))
    if (next === undefined) fields.current[from]?.blur()
    else fields.current[next]?.focus()
  }
  const shout = () => { onSound('soco'); send({ move: 'stop', answers: answers.map(cleanText) }) }
  if (unsure) return <div className="phase phase--fill" />
  if (drawing && startsAt) {
    return (
      <div className="phase phase--fill stop-draw" role="status" aria-label="Sorteando a letra">
        <p>A letra é</p><RollingLetter letter={letter} startsAt={startsAt} onLand={onLand} />
      </div>
    )
  }
  return (
    <div className="phase phase--fill stop-phase">
      <header className="stop-top">
        <b className="stop-letter" aria-label={`Letra ${letter}`}>{letter}</b>
        <div>{writing && expiresAt && <AnswerCountdownBar key={expiresAt} expiresAt={expiresAt} totalSec={stop.timeSec} />}</div>
        {/* No iPhone o teclado cobre a barra de baixo. mousedown não tira o foco, senão o botão sumiria antes do toque. */}
        {full && typing && writing && <button type="button" className="stop-button is-small" aria-label="Gritar STOP" disabled={loading} onMouseDown={(e) => e.preventDefault()} onClick={shout}>STOP!</button>}
      </header>
      <div className="stop-grid" onFocus={() => setTyping(true)} onBlur={() => setTyping(false)}>
        {stop.themes.map((theme, i) => {
          const ok = fitsLetter(answers[i], letter)
          const bad = !ok && answers[i].trim() !== ''
          return (
            <label key={theme} className={`stop-card is-field ${ok ? 'is-full' : ''} ${bad ? 'is-bad' : ''}`}>
              <b>{theme}</b><i aria-hidden>{themeEmoji(theme)}</i>
              <input
                ref={(el) => { fields.current[i] = el }} value={answers[i]} maxLength={STOP_ANSWER_MAX} readOnly={!writing} placeholder={`${letter}...`}
                autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint={missing > (ok ? 0 : 1) ? 'next' : 'done'} aria-invalid={bad}
                onChange={(e) => setDraft((d) => ({ ...d, [i]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); advance(i) } }}
              />
              {bad && <small>Tem que começar com {letter}</small>}
            </label>
          )
        })}
      </div>
      {!onTv && <Progress stop={stop} players={players} meId={meId} />}
      <ActionBar>
        <button
          type="button" className="stop-button" disabled={!full || !writing || loading}
          onClick={shout}
        >
          {full ? 'STOP!' : missing === 1 ? 'Falta 1' : `Faltam ${missing}`}
        </button>
      </ActionBar>
    </div>
  )
}

/** Quanto cada um já preencheu. */
function Progress({ stop, players, meId }: Pick<Shared, 'stop' | 'players' | 'meId'>) {
  const others = players.filter((p) => p.id !== meId && stop.activePlayerIds.includes(p.id))
  return (
    <ul className="stop-progress" aria-label="Quanto cada um já preencheu">
      {others.map((p) => (
        <li key={p.id}><Avatar nick={p.nick} color={p.color} size={38} shadow={false} disc /><span>{p.nick}</span><b>{stop.filled?.[p.id] ?? 0}/{stop.themes.length}</b></li>
      ))}
    </ul>
  )
}

function Watching(props: Shared) {
  return (
    <div className="phase phase--fill stop-phase">
      <header className="stop-top"><b className="stop-letter">{props.stop.letter}</b><h2 className="phase-title">A galera está escrevendo</h2></header>
      {props.onTv ? <LookAtTv>Dá pra acompanhar quem está na frente.</LookAtTv> : <Progress {...props} />}
    </div>
  )
}

/** STOP! em cima de tudo. Some sozinho. */
function Halt({ by, line, onSound }: { by?: Player; line: string; onSound: (sound: GameSound) => void }) {
  useEffect(() => { onSound('patada') }, [onSound])
  return (
    <div className="stop-halt" role="status" style={by && whoStyle(by.color)}>
      {by && <Avatar nick={by.nick} color={by.color} size={190} shadow={false} />}
      <strong>STOP!</strong><p>{line}</p>
    </div>
  )
}

const GUARD_MS = 700
/** Um tema por vez. Tocar numa resposta contesta. */
function Check({ stop, check, players, meId, isHost, loading, send, onSound, nick }: Shared & { check: NonNullable<StopState['check']> }) {
  const theme = stop.themes[check.theme]
  const people = check.rows.length
  const needed = strikesNeeded(people)
  const last = check.theme + 1 >= stop.themes.length
  const playing = stop.activePlayerIds.includes(meId)
  // O segundo toque no mesmo botão cairia no tema seguinte.
  const [settled, setSettled] = useState(-1)
  useEffect(() => { const t = setTimeout(() => setSettled(check.theme), GUARD_MS); return () => clearTimeout(t) }, [check.theme])
  const strikes = check.rows.reduce((n, r) => n + r.against.length, 0)
  const before = useRef({ theme: check.theme, strikes })
  useEffect(() => {
    if (before.current.theme !== check.theme) onSound('carta')
    else if (strikes > before.current.strikes) onSound('voto')
    before.current = { theme: check.theme, strikes }
  }, [check.theme, strikes, onSound])
  // A marca aparece no toque. Se o envio falhar, ela volta.
  const [marks, setMarks] = useState<Record<string, boolean>>({})
  const [sending, setSending] = useState<string | null>(null)
  async function strike(target: string, on: boolean) {
    const key = `${check.theme}:${target}`
    setMarks((m) => ({ ...m, [key]: on }))
    setSending(key)
    const ok = await send({ move: 'strike', target, on })
    setSending((s) => (s === key ? null : s))
    if (!ok) setMarks(({ [key]: _, ...rest }) => rest)
  }
  const host = players.find((p) => p.isHost)?.nick ?? 'O host'
  return (
    <div className="phase phase--fill stop-phase">
      <header className="stop-top">
        <b className="stop-letter" aria-label={`Letra ${stop.letter}`}>{stop.letter}</b>
        <div><p>Tema {check.theme + 1} de {stop.themes.length}</p><h2>{theme} <span aria-hidden>{themeEmoji(theme)}</span></h2></div>
      </header>
      {playing && <p className="phase-note">Roubada? Toque nela. {needed === 1 ? '1 voto derruba.' : `${needed} votos derrubam.`}</p>}
      <ul className="stop-grid" key={check.theme}>
        {groupRows(check.rows).map((group) => {
          const [row] = group
          const key = `${check.theme}:${row.playerId}`
          const mine = marks[key] ?? row.against.includes(meId)
          const open = playing && !group.some((r) => r.playerId === meId) && (row.out === null || row.out === 'contestada')
          const note = answerNote(row, needed)
          const body = (
            <>
              <span className="stop-said"><strong>{row.text || 'Em branco'}</strong><em>{row.points}</em></span>
              <span className="stop-who">
                {group.map((r) => {
                  const player = players.find((p) => p.id === r.playerId)
                  return <span key={r.playerId}>{player && <Avatar nick={player.nick} color={player.color} size={32} shadow={false} disc />}<span>{nick(r.playerId)}</span></span>
                })}
              </span>
              {note && <small>{note}</small>}
            </>
          )
          const look = `stop-answer ${row.out ? 'is-out' : ''} ${row.out === 'vazia' ? 'is-blank' : ''} ${row.points === 10 ? 'is-alone' : ''} ${mine ? 'is-mine' : ''}`
          return (
            <li key={row.playerId} className={group.length > 2 || row.out === 'vazia' ? 'is-wide' : undefined}>
              {open
                ? <button type="button" className={look} aria-pressed={mine} disabled={sending === key || settled !== check.theme} onClick={() => strike(row.playerId, !mine)}>{body}</button>
                : <div className={look}>{body}</div>}
            </li>
          )
        })}
      </ul>
      <ActionBar>
        {isHost
          ? <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading || settled !== check.theme} onClick={() => send({ move: 'nextTheme' })}>{last ? 'Ver o placar' : 'Próximo tema'}</button>
          : <p className="cml-bar-note">{host} passa pro próximo tema</p>}
      </ActionBar>
    </div>
  )
}

function RoundScore({ stop, players, last, isHost, loading, send, onSound, nick }: Shared & { last: NonNullable<StopState['lastRound']> }) {
  const final = stop.round >= stop.totalRounds
  const host = players.find((p) => p.isHost)?.nick ?? 'O host'
  return (
    <div className="phase phase--fill stop-phase">
      <header className="stop-top">
        <b className="stop-letter" aria-label={`Letra ${last.letter}`}>{last.letter}</b>
        <div><p>Letra {stop.round} de {stop.totalRounds}</p><h2>{final ? 'Placar final' : 'Placar parcial'}</h2></div>
      </header>
      <StopScoreboard stop={stop} points={last.points} players={players} nick={nick} onSound={onSound} />
      <ActionBar>
        {isHost
          ? <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => send({ move: 'next' })}>{final ? 'Ver quem ganhou' : 'Próxima letra'}</button>
          : <p className="cml-bar-note">{final ? `${host} vai mostrar quem ganhou` : `${host} vai chamar a próxima letra`}</p>}
      </ActionBar>
    </div>
  )
}
