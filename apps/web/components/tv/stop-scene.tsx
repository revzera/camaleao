'use client'

import './stop-scene.css'
import { useCallback, useEffect, useRef, type CSSProperties } from 'react'
import confetti from 'canvas-confetti'
import type { Player } from '@/components/game/game-types'
import { standings } from '@/components/game/modes/na-medida/standings'
import { RollingLetter, useDraw } from '@/components/game/modes/stop/letter'
import { endLines, stoppedLine } from '@/components/game/modes/stop/lines'
import { useClimb } from '@/components/game/modes/stop/scoreboard'
import type { StopState } from '@/lib/game/modes/stop'
import { strikesNeeded, themeEmoji } from '@/lib/game/modes/stop-rules'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import { Board, packed } from './na-medida-scene'
import { Podium, type PodiumPlace } from './podium'
import type { TvSceneProps } from './scenes'
import { TvMedal } from './tv-person'

type Common = Pick<TvSceneProps, 'resumed' | 'onSound'> & { stop: StopState; players: Player[] }

const nickOf = (players: Player[]) => (id: string) => players.find((p) => p.id === id)?.nick ?? 'Quem saiu'

export function TvStop({ game, resumed, onSound }: TvSceneProps) {
  const { stop, players, phase } = game
  if (!stop) return null
  const shared = { stop, players, resumed, onSound }
  const halted = phase === 'stopCollect' || (phase === 'stopCheck' && stop.check?.theme === 0)
  return (
    <>
      {phase === 'stopReady' && <Themes {...shared} />}
      {(phase === 'stopWrite' || phase === 'stopCollect') && stop.letter && <Writing key={`writing${stop.round}`} {...shared} letter={stop.letter} expiresAt={phase === 'stopWrite' ? game.turnExpiresAt : null} />}
      {phase === 'stopCheck' && stop.check && <Checking {...shared} check={stop.check} />}
      {phase === 'roundReveal' && stop.lastRound && <Climb key={`climb${stop.round}`} {...shared} last={stop.lastRound} />}
      {phase === 'reveal' && <Finish {...shared} result={game.result} />}
      {halted && !resumed && <Halt key={`halt${stop.round}`} line={stoppedLine(stop, nickOf(players))} onSound={onSound} />}
    </>
  )
}

function Head({ letter, small, title }: { letter: string | null; small: string; title: string }) {
  return (
    <header className="tvs-head">
      <b className="tvs-letter">{letter ?? '?'}</b>
      <div><p>{small}</p><h1 className={title.length > 24 ? 'is-long' : undefined}>{title}</h1></div>
    </header>
  )
}

const ThemeCards = ({ themes }: { themes: string[] }) => (
  <ul className="tvs-themes">
    {themes.map((theme, i) => <li key={theme} style={{ animationDelay: `${i * 0.06}s` }}><i aria-hidden>{themeEmoji(theme)}</i><span className={theme.length > 15 ? 'is-long' : undefined}>{theme}</span></li>)}
  </ul>
)

function Themes({ stop, players, resumed, onSound }: Common) {
  useEffect(() => { if (!resumed) onSound('votacao') }, [resumed, onSound])
  const people = standings(stop, players).map((r) => r.player)
  const host = players.find((p) => p.isHost)?.nick ?? 'O host'
  return (
    <>
      <Head letter={null} small={`Letra ${stop.round} de ${stop.totalRounds}`} title="Preparados?" />
      <div className={`tvs-main ${packed(stop)}`}><ThemeCards themes={stop.themes} /></div>
      <p className={`tvs-foot ${packed(stop)}`}>{host} vai sortear a letra</p>
      <aside className={`tvm-side ${packed(stop)}`}><Board two={!!packed(stop)} label="Placar" height={476} people={people} value={(id) => stop.scores[id] ?? 0} /></aside>
    </>
  )
}

function Writing({ stop, players, resumed, onSound, letter, expiresAt }: Common & { letter: string; expiresAt: number | null }) {
  const { drawing, startsAt } = useDraw(expiresAt, stop.timeSec)
  const seconds = useSecondsLeft(expiresAt)
  const total = Object.values(stop.filled ?? {}).reduce((a, b) => a + b, 0)
  const before = useRef(total)
  useEffect(() => {
    if (total > before.current) onSound('tique')
    before.current = total
  }, [total, onSound])
  useEffect(() => { if (!resumed) onSound('suspense') }, [resumed, onSound])
  const onLand = useCallback(() => onSound('crava'), [onSound])
  if (drawing && startsAt) return <div className="tvs-draw"><p>A letra é</p><RollingLetter letter={letter} startsAt={startsAt} onLand={onLand} /></div>
  const people = players.filter((p) => stop.activePlayerIds.includes(p.id))
  const filled = (id: string) => stop.filled?.[id] ?? 0
  return (
    <>
      <Head letter={letter} small={`Letra ${stop.round} de ${stop.totalRounds}`} title={`Tudo com ${letter}!`} />
      {seconds !== null && <p className={`tvs-clock ${seconds <= 10 ? 'is-urgent' : ''}`}>{Math.min(seconds, stop.timeSec)}</p>}
      <div className={`tvs-main ${packed(stop)}`}><ThemeCards themes={stop.themes} /></div>
      <p className={`tvs-foot ${packed(stop)}`}>Quem preencher tudo primeiro grita STOP</p>
      <aside className={`tvm-side ${packed(stop)}`}>
        <Board two={!!packed(stop)} label="Quanto cada um já preencheu" height={476} people={people} lit={people.filter((p) => filled(p.id) === stop.themes.length).map((p) => p.id)} value={(id) => `${filled(id)}/${stop.themes.length}`} />
      </aside>
    </>
  )
}

function Halt({ line, onSound }: { line: string; onSound: TvSceneProps['onSound'] }) {
  useEffect(() => { onSound('patada') }, [onSound])
  return <div className="tvs-halt" role="status"><strong>STOP!</strong><p>{line}</p></div>
}

function Checking({ stop, players, onSound, check }: Common & { check: NonNullable<StopState['check']> }) {
  const theme = stop.themes[check.theme]
  const strikes = check.rows.reduce((n, r) => n + r.against.length, 0)
  const before = useRef({ theme: check.theme, strikes })
  useEffect(() => {
    if (before.current.theme !== check.theme) onSound('carta')
    else if (strikes > before.current.strikes) onSound('voto')
    before.current = { theme: check.theme, strikes }
  }, [check.theme, strikes, onSound])
  const needed = strikesNeeded(check.rows.length)
  const columns = check.rows.length <= 4 ? 2 : check.rows.length <= 9 ? 3 : 4
  return (
    <>
      <Head letter={stop.letter} small={`Tema ${check.theme + 1} de ${stop.themes.length}`} title={`${theme} ${themeEmoji(theme)}`} />
      <ul key={check.theme} className="tvs-answers" style={{ '--cols': columns, '--rows': Math.ceil(check.rows.length / columns) } as CSSProperties}>
        {check.rows.map((row, i) => {
          const player = players.find((p) => p.id === row.playerId)
          const note = row.out === 'letra' ? 'Letra errada' : row.out === 'contestada' ? 'A galera derrubou'
            : row.against.length > 0 ? `${row.against.length} de ${needed} contra` : row.points === 5 ? 'Repetida' : ''
          return (
            <li key={row.playerId} className={`${row.out ? 'is-out' : ''} ${row.out === 'vazia' ? 'is-blank' : ''}`} style={{ animationDelay: `${i * 0.05}s` }}>
              {player && <TvMedal person={player} size={columns === 4 ? 54 : 70} />}
              <div><small>{player?.nick ?? 'Quem saiu'}{note && <em>{note}</em>}</small><strong className={row.text.length > 14 ? 'is-long' : undefined}>{row.text || 'Em branco'}</strong></div>
              <b>{row.points}</b>
            </li>
          )
        })}
      </ul>
      <p className="tvs-foot is-wide">Achou roubada? Toque na resposta no celular. {needed === 1 ? 'Um voto derruba.' : `Com ${needed} votos ela cai.`}</p>
    </>
  )
}

function Climb({ stop, players, resumed, onSound, last }: Common & { last: NonNullable<StopState['lastRound']> }) {
  const rows = useClimb(stop, last.points, players, onSound, resumed)
  const two = rows.length > 8
  const per = two ? Math.ceil(rows.length / 2) : rows.length
  return (
    <>
      <Head letter={last.letter} small={`Letra ${stop.round} de ${stop.totalRounds}`} title={stop.round >= stop.totalRounds ? 'Placar final' : 'Placar parcial'} />
      <ol className={`tvs-climb ${two ? 'is-two' : ''}`} aria-label="Placar" style={{ '--row': `${Math.min(88, Math.floor(520 / per))}px` } as CSSProperties}>
        {rows.map(({ player: p, place, score, at, gain }) => (
          <li key={p.id} className={place === 1 && score > 0 ? 'is-first' : undefined} style={{ '--x': Math.floor(at / per), '--y': at % per } as CSSProperties}>
            <b>{place}º</b><TvMedal person={p} size={Math.min(66, Math.floor(520 / per) - 14)} /><span className={p.nick.length > 12 ? 'is-long' : undefined}>{p.nick}</span>
            <em>+{gain}</em><strong>{score}</strong>
          </li>
        ))}
      </ol>
    </>
  )
}

function Finish({ stop, players, result, resumed, onSound }: Common & { result: TvSceneProps['game']['result'] }) {
  const rows = standings(stop, players)
  const winnerIds = result?.winnerPlayerIds ?? []
  const hasWinner = winnerIds.length > 0
  useEffect(() => {
    if (resumed) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#FFE08A', '#B3261E', '#FFFFFF', '#141414'] })
  }, [hasWinner, resumed, onSound])
  const winners = rows.filter((r) => winnerIds.includes(r.player.id)).map((r) => r.player.nick)
  const title = !hasWinner ? 'Ninguém fez ponto'
    : winners.length > 3 ? `${winners.length} pessoas empatadas`
      : `${winners.join(' e ')} ${winners.length > 1 ? 'ganharam' : 'ganhou'} o Stop`
  const places: PodiumPlace[] = [1, 2, 3].flatMap((place) => {
    const here = rows.filter((r) => r.place === place && r.score > 0)
    return here.length ? [{ id: String(place), rank: place, people: here.map((r) => r.player), note: `${here[0].score} pontos` }] : []
  })
  return (
    <>
      <div className="tvs-end">
        <h1 className={title.length > 24 ? 'is-long' : undefined}>{title}</h1>
        {places.length > 0 && <Podium places={places} open={3} width={790} height={420} still={resumed} />}
        {endLines(stop, nickOf(players)).map((line) => <p key={line}>{line}</p>)}
      </div>
      <aside className="tvm-side is-tall"><Board label="Classificação" height={590} people={rows.map((r) => r.player)} value={(id) => stop.scores[id] ?? 0} lit={winnerIds} /></aside>
    </>
  )
}
