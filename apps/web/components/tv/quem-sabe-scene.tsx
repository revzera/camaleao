'use client'

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Crown, Timer } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Burst } from '@/components/game/shared/burst'
import { Coin } from '@/components/ui/coin'
import type { GameState, Player } from '@/components/game/game-types'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { formatNumber } from '@/lib/format-number'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import { soundAt } from '@/lib/hooks/use-game-sounds'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { RULER_W, rulerOf, type Mark, type Ruler } from './quem-sabe-ruler'
import { betMedal, betsFit, betTall, matWidth } from './quem-sabe-bets'
import { BETS_STEPS, QSM_END_STEPS, passesOf, qsmRoundSteps, type QsmResult } from './quem-sabe-timing'
import { TvCrowd, TvMedal, TvNick, whoStyle } from './tv-person'
import { TvRanking } from './tv-ranking'
import './quem-sabe-scene.css'

/** A plaquinha vira primeiro. Aí a régua cai (`qsm-rubble`) ou a linha crava em quem acertou. */
const BREAK_MS = 500
/** O último a cair não pode atrasar as moedas. */
const FALLS_MS = 320

export function TvQuemSabe({ game, resumed, onSound }: TvSceneProps) {
  const shared = { game, resumed, onSound }
  if (game.phase === 'reveal' && game.result) return <Finish {...shared} result={game.result} />
  // Cada rodada remonta: a animação de uma não sobra na outra.
  const round = game.qsmCurrentRoundIndex ?? 0
  if (game.phase === 'roundReveal' && game.qsmCurrentRoundResult) return <Reveal key={round} {...shared} result={game.qsmCurrentRoundResult} />
  if (game.phase === 'betting') return <Betting {...shared} />
  return <Guessing key={round} {...shared} />
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')
const sizeFor = (text: string, sizes: [limit: number, px: number][]) => sizes.find(([limit]) => text.length <= limit)?.[1] ?? sizes.at(-1)![1]
const isClosestFarthest = (game: GameState) => game.qsmScoringMode === 'closest-farthest'

/** Um som a cada pessoa que termina de mandar a sua. */
function useDoneSound(count: number, onSound: TvSceneProps['onSound']) {
  const heard = useRef(count)
  useEffect(() => {
    if (count > heard.current) onSound('voto')
    heard.current = count
  }, [count, onSound])
}

/** Quanta gente já foi e, perto do fim, quem a mesa está esperando. */
function doneText(players: Player[], doneIds: string[], did: string, todo: string) {
  const missing = players.filter((p) => !doneIds.includes(p.id))
  if (missing.length === 0) return `Todo mundo ${did === 'responderam' ? 'respondeu' : 'apostou'}`
  if (missing.length <= 3 && missing.length < players.length) return `Falta ${listNames(missing.map((p) => p.nick))} ${todo}`
  return `${players.length - missing.length} de ${players.length} ${did}`
}

function Guessing({ game, resumed, onSound }: TvSceneProps) {
  const { players } = game
  const text = game.currentQuestionText ?? ''
  const done = game.qsmAnsweredPlayerIds ?? []
  const round = (game.qsmCurrentRoundIndex ?? 0) + 1
  const total = game.qsmRoundCount ?? round
  const seconds = useSecondsLeft(game.turnExpiresAt)
  const hurry = seconds !== null && seconds > 0 && seconds <= 5
  useEffect(() => { if (!resumed) onSound('carta') }, [resumed, onSound])
  useEffect(() => { if (hurry) onSound('tique') }, [hurry, seconds, onSound])
  useDoneSound(done.length, onSound)
  const closest = isClosestFarthest(game)

  return (
    <>
      <header className="qsm-top">
        <p>Rodada {round} de {total}{round === total && !closest && ', depois tem aposta'}</p>
        {seconds !== null && <p className={`qsm-clock ${hurry ? 'is-hurry' : ''}`} role="timer"><Timer size={34} strokeWidth={2.8} aria-hidden /> {seconds}</p>}
      </header>
      <div className={`qsm-ask ${resumed ? 'is-still' : ''}`}>
        <h1 style={{ fontSize: sizeFor(text, [[60, 80], [100, 64], [150, 52], [Infinity, 42]]) }}>{text}</h1>
        <p>
          {game.currentQuestionUnit && <b>Em {game.currentQuestionUnit}</b>}
          <span>{closest ? 'O mais perto ganha, o mais longe perde' : 'Ganha quem chegar mais perto sem passar'}</span>
        </p>
      </div>
      <div className="qsm-people">
        <TvCrowd
          people={players} width={1184} height={256} max={138}
          className={(p) => (done.includes(p.id) ? 'qsm-done' : 'qsm-thinking')}
          badge={(p) => (
            <>
              {done.includes(p.id) && <span className="tv-crown" title="Já respondeu"><Check strokeWidth={4} /></span>}
              <span className="tv-score"><Coin size={18} /> {(game.qsmPlayerCoins?.[p.id] ?? 0).toString().replace('-', '−')}</span>
            </>
          )}
        />
      </div>
      <p className="qsm-foot">{doneText(players, done, 'responderam', 'responder')}</p>
    </>
  )
}

/** Alturas no palco: os palpites pousam em cima da linha e quem passa cai embaixo. */
const LINE_Y = 456
/** Com gente embaixo da linha, sobe um pouco pra caber a colocação no pé. */
const CROWD_LINE_Y = 444
const LINE_GAP = 42

/** Pedaços em que a régua quebra. */
const RUBBLE = 5

type Look = 'out' | 'best' | 'worst' | 'passed' | null

/** Uma pessoa na régua: rosto, nome e o número que ela chutou. */
function Guess({ person, guess, ruler, look, drop, prize, checked, wait = 0, nailed = false }: {
  person: Player
  guess: number
  ruler: Ruler
  look: Look
  /** Espera antes de pousar, em ms. Nulo: já estava aqui. */
  drop: number | null
  /** Colocação e moedas, só depois da resposta. */
  prize?: { label: string; coins: number } | null
  checked?: boolean
  /** Quem passou mais longe cai depois, em ms. */
  wait?: number
  /** Acertou em cheio: a linha crava aqui, e a festa é no rosto. */
  nailed?: boolean
}) {
  const { x, below } = ruler.spots[person.id]
  const { size, room, crowd } = ruler
  const fell = look === 'out' && !crowd
  const height = size + 60
  const number = formatNumber(guess)
  const line = crowd ? CROWD_LINE_Y : LINE_Y
  const down = below || fell
  return (
    <div
      className={`qsm-p ${below ? 'is-below' : ''} ${drop === null ? '' : 'is-landing'} ${look ? `is-${look}` : ''} ${fell ? 'is-fallen' : ''} ${nailed ? 'is-nailed' : ''}`}
      style={{ left: x, top: down ? line + LINE_GAP + (fell ? 10 : 0) : line - LINE_GAP - height, height, width: room - 6, animationDelay: fell ? undefined : `${drop ?? 0}ms`, '--up': `${-(height + 2 * LINE_GAP + 10)}px`, '--slip': `${Math.max(0, wait)}ms` } as CSSProperties}
    >
      <span className="qsm-face">{nailed && <Burst size={size * 2.7} delay={BREAK_MS} color="#FFD02B" />}<TvMedal person={person} size={size} />
        {checked && <span className="tv-crown" title="Já apostou"><Check strokeWidth={4} /></span>}
      </span>
      <TvNick person={person} width={room - 20} font={20} lines={1} />
      <b className="qsm-number" style={{ fontSize: Math.min(28, (room - 17) / (number.length * 0.61)) }}>{number}</b>
      {prize && <span className={`qsm-prize ${prize.coins < 0 ? 'is-loss' : ''}`} style={{ fontSize: room < (prize.label.length > 2 ? 150 : 125) ? 21 : 25 }}><b>{prize.label}</b> {signed(prize.coins)} <Coin size={20} /></span>}
    </div>
  )
}

/** Quem não mandou número fica fora da régua, mas com o nome na tela. */
function NoGuess({ people }: { people: Player[] }) {
  if (people.length === 0) return null
  const names = people.slice(0, 4).map((p) => p.nick).join(', ')
  return <p className="qsm-foot">Sem palpite: {names}{people.length > 4 && ` e mais ${people.length - 4}`}</p>
}

function Betting({ game, resumed, onSound }: TvSceneProps) {
  const { players } = game
  const text = game.currentQuestionText ?? ''
  const guesses = game.qsmCurrentRoundGuesses ?? {}
  const done = game.qsmBettedPlayerIds ?? []
  const here = players.filter((p) => guesses[p.id] != null)
  const ruler = rulerOf(here.map((p) => ({ id: p.id, guess: guesses[p.id] })), players.length, null)
  // Pousam da esquerda pra direita.
  const inLine = [...here].sort((a, b) => ruler.spots[a.id].x - ruler.spots[b.id].x).map((p) => p.id)
  const [still] = useState(resumed)
  useEffect(() => { if (!resumed) onSound('votacao') }, [resumed, onSound])
  useDoneSound(done.length, onSound)
  const line = ruler.crowd ? CROWD_LINE_Y : LINE_Y
  return (
    <>
      <Question text={text} unit={game.currentQuestionUnit} />
      <div className="qsm-verdict"><h2>Quem vence a final? Apostem no celular</h2></div>
      <div className="qsm-ruler">
        <span className="qsm-line" style={{ top: line }} />
        {here.map((p) => (
          <Guess key={p.id} person={p} guess={guesses[p.id]} ruler={ruler} look={null} checked={done.includes(p.id)} drop={still ? null : 300 + inLine.indexOf(p.id) * 110} />
        ))}
      </div>
      {!ruler.crowd && <ChipPile people={players} doneIds={done} startX={(id) => ruler.spots[id]?.x ?? RULER_W / 2} />}
      <p className={ruler.crowd ? 'qsm-foot' : 'qsm-bet-count'}>{doneText(players, done, 'apostaram', 'apostar')}</p>
    </>
  )
}

const CHIP = 84
const PILE_X = 780
/** Fichas em cima de fichas: a fileira de baixo é a maior. */
function pileSpots(count: number) {
  const bottom = Math.min(count, Math.ceil((count + 1) / 2))
  return Array.from({ length: count }, (_, i) => {
    const up = i >= bottom
    const inRow = up ? count - bottom : bottom
    const k = up ? i - bottom : i
    return { x: PILE_X + (k - (inRow - 1) / 2) * (CHIP + 10), y: up ? 530 : 606, turn: ((i * 47) % 30) - 15 }
  })
}

/** Quem apostou joga a sua ficha. Em quem e quanto, só depois da resposta. */
function ChipPile({ people, doneIds, startX }: { people: Player[]; doneIds: string[]; startX: (id: string) => number }) {
  // Na ordem em que chegaram: o servidor não guarda a ordem das apostas.
  const [order, setOrder] = useState(doneIds)
  const fresh = doneIds.filter((id) => !order.includes(id))
  if (fresh.length > 0) setOrder([...order, ...fresh])
  const [already] = useState(() => new Set(doneIds))
  const thrown = order.filter((id) => doneIds.includes(id))
  return (
    <div className="qsm-pile">
      {pileSpots(people.length).map(({ x, y, turn }, i) => {
        const person = people.find((p) => p.id === thrown[i])
        return (
          <Fragment key={i}>
            {!person && <span className="qsm-chip-spot" style={{ left: x, top: y, width: CHIP, height: CHIP }} />}
            {person && (
              <span
                key={person.id} className={`qsm-chip ${already.has(person.id) ? '' : 'is-thrown'}`} title={`${person.nick} apostou`}
                style={{ ...whoStyle(person.color), left: x, top: y, width: CHIP, height: CHIP, rotate: `${turn}deg`, '--from-x': `${startX(person.id) - x}px`, '--from-y': `${300 - y}px` } as CSSProperties}
              ><TvMedal person={person} size={CHIP - 24} /></span>
            )}
          </Fragment>
        )
      })}
    </div>
  )
}

function Question({ text, unit }: { text: string; unit?: string | null }) {
  return (
    <header className="qsm-question">
      <h1 style={{ fontSize: sizeFor(text, [[60, 48], [110, 40], [160, 34], [Infinity, 30]]) }}>{text}{unit && <small> Em {unit}.</small>}</h1>
    </header>
  )
}

function Reveal({ game, result, resumed, onSound }: TvSceneProps & { result: QsmResult }) {
  const { players } = game
  const order = (game.qsmRevealOrder ?? []).filter((id) => players.some((p) => p.id === id))
  const revealed = game.qsmRevealStep ?? 0
  const open = new Set((game.qsmRevealOrder ?? []).slice(0, revealed))
  const { answer } = result
  // Quem já estava na régua quando a TV abriu não pousa de novo.
  const [already] = useState(() => new Set(resumed ? open : []))

  const steps = answer === null ? [] : qsmRoundSteps(result)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const passes = passesOf(result)
  const traveling = answer !== null && step >= 1
  const passed = Math.max(0, Math.min(passes, step - 1))
  const hesitating = traveling && step === passes + 2
  const shown = traveling && step >= passes + 3
  const paid = traveling && step >= passes + 4
  const bets = answer !== null && step >= passes + 5 ? result.bets ?? [] : []

  const byId = new Map(players.map((p) => [p.id, p]))
  const resultOf = new Map(result.playerResults.map((r) => [r.playerId, r]))
  const marks: Mark[] = order.flatMap((id) => {
    const guess = resultOf.get(id)?.guess
    return open.has(id) && guess != null ? [{ id, guess }] : []
  })
  const ruler = rulerOf(marks, order.length, shown ? answer : null)
  const values = [...new Set(marks.map((m) => m.guess))].sort((a, b) => a - b)
  const closest = isClosestFarthest(game)
  const winners = result.playerResults.filter((r) => (closest ? (r.coins ?? 0) > 0 : r.place === 1))
  const hasWinner = winners.length > 0
  const waiting = order.filter((id) => !open.has(id))
  const landed = marks.length

  // Passou da resposta: a régua quebra ali, e quem estava em cima cai.
  const over = shown && !closest && !ruler.crowd ? marks.filter((m) => m.guess > answer!).sort((a, b) => a.guess - b.guess).map((m) => m.id) : []
  const breaks = over.length > 0

  const heard = useRef(resumed ? landed : 0)
  useEffect(() => {
    if (landed > heard.current) onSound('aberto')
    heard.current = landed
  }, [landed, onSound])
  const beat = resumed || !traveling ? null : paid ? (bets.length ? 'bets' : 'paid') : shown ? 'shown' : hesitating ? 'hesitating' : `pass${passed}`
  useEffect(() => {
    if (beat === null) return
    if (beat === 'bets') return
    if (beat === 'paid') onSound(hasWinner ? 'leva' : 'rasgou')
    else if (beat === 'shown') {
      onSound('aberto')
      if (breaks) return soundAt(onSound, 'queda', BREAK_MS)
    } else if (beat === 'hesitating') onSound('suspense')
    else if (beat !== 'pass0') onSound('tique')
  }, [beat, breaks, hasWinner, onSound])

  if (bets.length > 0) return <Bets result={result} bets={bets} byId={byId} resumed={resumed} onSound={onSound} />

  const lookOf = (id: string): Look => {
    const r = resultOf.get(id)
    if (!r || r.guess === null || answer === null) return null
    if (!shown) return traveling && passed > 0 && r.guess <= values[passed - 1] ? 'passed' : null
    if (!closest && r.guess > answer) return 'out'
    if (!paid) return null
    if (winners.includes(r)) return 'best'
    return (r.coins ?? 0) < 0 ? 'worst' : null
  }
  const prizeOf = (id: string) => {
    const r = resultOf.get(id)
    if (!paid || !r?.coins) return null
    return { label: r.place ? `${r.place}º` : r.coins > 0 ? 'Perto' : 'Longe', coins: r.coins }
  }
  const line = ruler.crowd ? CROWD_LINE_Y : LINE_Y
  const at = shown ? ruler.answerX! : ruler.stopAfter(passed)
  const nailed = shown && marks.some((m) => m.guess === answer)
  const chunk = (RULER_W - at) / RUBBLE

  return (
    <>
      <Question text={result.questionText} unit={result.unit} />
      <div className={`qsm-verdict ${resumed ? 'is-still' : ''}`} aria-live="polite">
        {paid ? <h2 key="paid" className="is-big">{verdict(result, winners, landed, byId)}</h2>
          : answer !== null ? <h2 key="answer">{shown ? 'A resposta certa!' : 'E a resposta é...'}</h2>
            : (
              <>
                <h2>{landed ? 'Falta abrir' : 'Palpites travados. Vamos abrir!'}</h2>
                <ul>{waiting.map((id) => <li key={id}><TvMedal person={byId.get(id)!} size={waiting.length > 14 ? 36 : 48} /></li>)}</ul>
              </>
            )}
      </div>
      <div className={`qsm-ruler ${resumed ? 'is-still' : ''}`}>
        <span className="qsm-line" style={{ top: line, width: over.length > 0 ? at : undefined }} />
        {over.length > 0 && Array.from({ length: RUBBLE }, (_, i) => <span key={i} className="qsm-rubble" style={{ left: at + i * chunk, top: line, width: chunk - 3, '--slip': `${i * 70}ms`, '--turn': `${[24, -31, 38, -22, 29][i]}deg` } as CSSProperties} />)}
        {traveling && <span className="qsm-line is-run" style={{ top: line, width: at }} />}
        {shown && <span className="qsm-cut" style={nailed ? { left: at, top: line - 244, height: 244 } : { left: at, top: line - 170, height: ruler.crowd ? 340 : 170 }} />}
        {order.map((id) => {
          const guess = resultOf.get(id)?.guess
          if (!ruler.spots[id] || guess == null) return null
          return (
            <Guess
              key={id} person={byId.get(id)!} guess={guess} ruler={ruler} look={lookOf(id)}
              drop={already.has(id) ? null : 0} prize={prizeOf(id)} wait={over.indexOf(id) * Math.min(90, FALLS_MS / over.length)} nailed={shown && !resumed && guess === answer}
            />
          )
        })}
        {traveling && (
          <span
            className={`qsm-answer ${shown ? 'is-open' : hesitating ? 'is-hesitating' : ''}`}
            style={{ left: at, top: line, '--back': `${(-100 * at) / RULER_W}%` } as CSSProperties}
          >
            {shown ? <span><b>{formatNumber(answer!)}</b>{result.unit && <small>{result.unit}</small>}</span> : <span><b>?</b></span>}
          </span>
        )}
      </div>
      <NoGuess people={order.filter((id) => open.has(id) && resultOf.get(id)?.guess == null).map((id) => byId.get(id)!)} />
    </>
  )
}

function verdict(result: QsmResult, winners: QsmResult['playerResults'], guesses: number, byId: Map<string, Player>) {
  if (guesses === 0) return 'Ninguém mandou palpite'
  if (winners.length === 0) return result.playerResults.some((r) => r.qualified) ? 'Todo mundo empatou' : 'Todo mundo passou!'
  const names = listNames(winners.map((r) => byId.get(r.playerId)?.nick ?? 'Quem saiu'))
  if (winners[0].guess === result.answer) return `Na mosca! ${names} ${winners.length > 1 ? 'acertaram' : 'acertou'}`
  return `${names} ${winners.length > 1 ? 'chegaram' : 'chegou'} mais perto`
}

function Bets({ result, bets, byId, resumed, onSound }: { result: QsmResult; bets: NonNullable<QsmResult['bets']>; byId: Map<string, Player>; resumed: boolean; onSound: TvSceneProps['onSound'] }) {
  const [now] = useSteps(BETS_STEPS)
  const told = resumed || now >= BETS_STEPS.length
  const here = bets.filter((b) => byId.has(b.bettorId))
  const played = here.filter((b) => b.amount > 0)
  const shy = here.filter((b) => b.amount === 0).map((b) => byId.get(b.bettorId)!)
  const guessOf = new Map(result.playerResults.map((r) => [r.playerId, r.guess]))
  const right = played.filter((b) => b.correct)
  const anyRight = right.length > 0
  useEffect(() => {
    if (resumed || played.length === 0) return
    if (told) onSound(anyRight ? 'premio' : 'queda')
    else onSound('votacao')
  }, [told, resumed, anyRight, played.length, onSound])

  // Um lugar na mesa pra cada palpite apostado, na ordem da régua.
  const spots = [...new Set(played.map((b) => b.targetPlayerId))]
    .sort((a, b) => (guessOf.get(a) ?? Infinity) - (guessOf.get(b) ?? Infinity))
    .map((id) => ({ id, bets: played.filter((b) => b.targetPlayerId === id).sort((a, b) => b.amount - a.amount) }))
  const { cell, lines, head } = betsFit(spots.map((s) => s.bets.length), 1184, 476)
  const lucky = right.map((b) => byId.get(b.bettorId)!.nick)
  const title = played.length === 0 ? 'Ninguém arriscou nada' : !told ? 'Hora das apostas'
    : !anyRight ? 'Ninguém acertou a aposta' : lucky.length > 3 ? `${lucky.length} dobraram a aposta!` : `${listNames(lucky)} ${lucky.length > 1 ? 'dobraram' : 'dobrou'} a aposta!`
  return (
    <div className={`qsm-bets ${told ? 'is-told' : ''} ${resumed ? 'is-still' : ''}`} aria-live="polite">
      <header>
        <h1 key={String(told)}>{title}</h1>
        <p>A resposta era <b>{formatNumber(result.answer!)}{result.unit && ` ${result.unit}`}</b></p>
      </header>
      <ul className="qsm-mats" style={{ '--cell': `${cell}px`, '--head': `${head}px` } as CSSProperties}>
        {spots.map((spot, k) => {
          const on = byId.get(spot.id) ?? { nick: 'Quem saiu', color: '#141414' }
          const number = guessOf.get(spot.id)
          const good = spot.bets[0].correct
          const width = matWidth(spot.bets.length, cell, lines)
          const text = number == null ? 'sem palpite' : formatNumber(number)
          return (
            <li key={spot.id} className={`qsm-mat ${told ? (good ? 'is-right' : 'is-wrong') : ''}`} style={{ ...whoStyle(on.color), width, '--in': `${k * 60}ms` } as CSSProperties}>
              <ul className="qsm-mat-bets">
                {spot.bets.map((b, i) => {
                  const by = byId.get(b.bettorId)!
                  return (
                    <li key={b.bettorId} style={{ width: cell, height: betTall(cell), '--in': `${Math.min(700, k * 60 + 200 + i * 80)}ms`, '--out': `${i * 50}ms` } as CSSProperties}>
                      <span className="qsm-mat-who"><TvMedal person={by} size={betMedal(cell)} /><TvNick person={by} width={cell - 14} font={Math.min(28, Math.max(20, cell * 0.17))} lines={1} /></span>
                      <span className="qsm-mat-coins">
                        <CoinStack amount={b.amount} />
                        {told && good && <CoinStack amount={b.amount} back />}
                        <b key={String(told)}>{!told ? b.amount : signed(good ? b.amount : -b.amount)}</b>
                      </span>
                    </li>
                  )
                })}
              </ul>
              <div className="qsm-mat-on">
                <TvMedal person={on} size={head - 8} />
                <span style={{ fontSize: Math.min(head * 0.36, (width - head - 26) / (on.nick.length * 0.56)) }}>{on.nick}</span>
                <b style={{ fontSize: Math.min(head * 0.42, (width - head - 26) / (text.length * 0.6)) }}>{text}</b>
              </div>
            </li>
          )
        })}
      </ul>
      {shy.length > 0 && played.length > 0 && (
        <div className="qsm-shy"><span>{shy.length > 1 ? 'Não arriscaram:' : 'Não arriscou:'}</span>{shy.slice(0, 5).map((p) => <TvNickTag key={p.id} person={p} />)}{shy.length > 5 && <span>e mais {shy.length - 5}</span>}</div>
      )}
    </div>
  )
}

const TvNickTag = ({ person }: { person: Player }) => <span className="qsm-shy-who" style={whoStyle(person.color)}><TvMedal person={person} size={34} />{person.nick}</span>

/** Até aqui a pilha tem uma moeda pra cada moeda. Mais que isso, vale o número. */
const TALLEST = 10
/** Moedas deitadas, uma em cima da outra. */
function CoinStack({ amount, back = false }: { amount: number; /** A que a mesa devolve. */ back?: boolean }) {
  const count = Math.min(TALLEST, amount)
  return (
    <svg className={`qsm-stack ${back ? 'is-back' : ''}`} viewBox="0 0 57 106" data-coins={count} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={3 + ((i * 5) % 4)} y={90 - i * 9.6} width="51" height="12" rx="5" fill={i % 2 ? '#FFD02B' : '#FFDE66'} stroke="#5E4300" strokeWidth="3" />
      ))}
    </svg>
  )
}

/** Degraus do pódio: colocação de cada grupo empatado, só pra quem pontuou. */
function podiumOf(people: Player[], coins: Record<string, number>, winnerId: string) {
  const totals = [...new Set(people.filter((p) => p.id !== winnerId && (coins[p.id] ?? 0) > 0).map((p) => coins[p.id]))].sort((a, b) => b - a)
  return totals.slice(0, 2).map((total) => people.filter((p) => p.id !== winnerId && coins[p.id] === total))
}

function Finish({ game, result, resumed, onSound }: TvSceneProps & { result: NonNullable<GameState['result']> }) {
  const coins = game.qsmPlayerCoins ?? {}
  const people = game.players.filter((p) => p.id in coins).sort((a, b) => coins[b.id] - coins[a.id])
  const winner = result.winner === 'draw' ? undefined : people.find((p) => p.id === result.winnerPlayerIds?.[0])
  const [now] = useSteps(QSM_END_STEPS)
  const step = resumed ? QSM_END_STEPS.length : now
  const crowned = step >= QSM_END_STEPS.length
  const unit = isClosestFarthest(game) ? ['ponto', 'pontos'] : ['moeda', 'moedas']
  const amount = (n: number) => `${n.toString().replace('-', '−')} ${unit[Math.abs(n) === 1 ? 0 : 1]}`
  const [second = [], third = []] = winner ? podiumOf(people, coins, winner.id) : []
  const hasWinner = !!winner
  const beat = resumed ? null : crowned ? 'end' : hasWinner && ((step === 1 && third.length) || (step === 2 && second.length)) ? `step${step}` : null
  useEffect(() => {
    if (beat === null) return
    if (beat !== 'end') { onSound('premio'); return }
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#5CEAA4', '#FFD02B', '#FFFFFF', '#141414'] })
  }, [beat, hasWinner, onSound])

  const top = people.length ? coins[people[0].id] : 0
  const tied = people.filter((p) => coins[p.id] === top)
  const place = (n: number, group: Player[], on: boolean) => (
    <div className={`qsm-step is-${n}`}>
      {on && group.length > 0 && (
        <>
          <div className="qsm-step-faces">
            {n === 1 && <Crown className="qsm-crown" size={84} fill="#FFD02B" color="#141414" strokeWidth={1.7} aria-hidden />}
            {group.slice(0, 6).map((p) => <TvMedal key={p.id} person={p} size={n === 1 ? 190 : group.length > 4 ? 62 : group.length > 2 ? 76 : group.length > 1 ? 100 : 124} />)}
          </div>
          <p>{listNames(group.map((p) => p.nick))}</p>
        </>
      )}
      <div className="qsm-block"><b>{n}</b>{on && group.length > 0 && <span>{amount(coins[group[0].id])}</span>}</div>
    </div>
  )

  return (
    <div className={resumed ? 'is-still' : ''}>
      <div className={`qsm-podium ${crowned ? '' : 'is-alone'}`} aria-live="polite">
        <h1 key={String(crowned)}>{!crowned ? 'E quem sabe mais é...' : winner ? `${winner.nick} sabe mais!` : 'Empate!'}</h1>
        {winner || !crowned ? (
          <div className="qsm-steps">
            {place(2, second, step >= 2)}
            {place(1, winner ? [winner] : [], crowned)}
            {place(3, third, step >= 1)}
          </div>
        ) : (
          <>
            <TvCrowd people={tied} width={760} height={400} max={190} />
            <p className="qsm-tied">{amount(top)} {tied.length > 1 ? 'pra cada' : ''}</p>
          </>
        )}
      </div>
      {crowned && (
        <div className="tv-side qsm-rank">
          <h2>{isClosestFarthest(game) ? 'Pontos' : 'Moedas'}</h2>
          <TvRanking label="Placar final" people={people} value={(id) => (coins[id] ?? 0).toString().replace('-', '−')} lit={winner ? [winner.id] : tied.map((p) => p.id)} />
        </div>
      )}
    </div>
  )
}
