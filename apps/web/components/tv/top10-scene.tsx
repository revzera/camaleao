'use client'

import { useEffect, useRef, useState } from 'react'
import { Crown, Heart, Hourglass } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { GameState, Player, Top10Answer } from '@/components/game/game-types'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { BREAK_MS, BrokenHeart, heartSound, Lamps, provenBefore, Punch, PUNCH_MS, punchSound } from '@/components/game/modes/top10-duvido/duvido'
import { Burst } from '@/components/game/shared/burst'
import { GameCardBack } from '@/components/table/game-card'
import { textOn } from '@/components/ui/text-on'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import { top10Reason } from '@/lib/game/modes/top10-reason'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import { fitText } from './fit'
import type { TvSceneProps } from './scenes'
import { lastAct, nextAct, type Top10Act } from './top10-acts'
import { ACT_STEPS, actMs, listSteps } from './top10-timing'
import { TvCrowd, TvMedal, whoStyle } from './tv-person'
import './top10-scene.css'

const SLOTS = 10
const GONE = { nick: 'Quem saiu', color: '#141414' }
const personOf = (players: Player[], id: string | null) => players.find((p) => p.id === id) ?? GONE
/** Fundo na cor da pessoa. Com letra escura, clareia: verde com preto não se lê do sofá. */
const plate = (color: string) => (textOn(color) === '#141414' ? { ...whoStyle(color), '--who': `color-mix(in oklab, ${color} 82%, #fff)` } : whoStyle(color))

export function TvTop10(props: TvSceneProps) {
  return <Match key={props.game.id} {...props} />
}

function Match({ game, resumed, onSound }: TvSceneProps) {
  // Os avisos entram em fila: a partida não espera a TV.
  const [seen, setSeen] = useState(game)
  const [acts, setActs] = useState<Top10Act[]>([])
  const [ending, setEnding] = useState<Top10Act | null>(() => (game.phase === 'reveal' && !resumed ? lastAct(null, game) : null))
  const [played, setPlayed] = useState<Top10Act | null>(null)
  if (game !== seen) {
    setSeen(game)
    if (game.phase === 'reveal') {
      // O celular já está contando o tempo do fim: larga o que faltava.
      if (seen.phase !== 'reveal') setEnding(lastAct(seen, game))
      if (acts.length) setActs([])
    } else {
      const act = nextAct(seen, game)
      if (act) setActs([...acts, act])
    }
  }
  const act = acts.at(0)
  useEffect(() => {
    if (!act) return
    const t = setTimeout(() => { setPlayed(act); setActs((all) => all.slice(1)) }, actMs(act.kind))
    return () => clearTimeout(t)
  }, [act])

  const said = game.pendingAnswer ? `${game.answers.at(-1)?.order}` : null
  const heard = useRef(resumed ? said : null)
  const busy = !!act
  useEffect(() => {
    if (busy || said === heard.current) return
    heard.current = said
    if (said) onSound('carta')
  }, [said, busy, onSound])

  if (game.phase === 'reveal') return game.result ? <End game={game} result={game.result} opening={ending} resumed={resumed} onSound={onSound} /> : null
  if (act) return <LiveAct key={act.key} act={act} game={game} onSound={onSound} />
  return <Round game={game} played={played} onSound={onSound} />
}

/* ── A mesa ── */

const SAID = { w: 940, h: 78, gap: 6 }
/** As respostas mais novas que couberem, na maior letra em que cabem todas. */
export function fitSaid(texts: string[]): { font: number; shown: number } {
  let shown = 0
  for (const font of [34, 28, 24, 20]) {
    const lines = Math.floor((SAID.h + SAID.gap) / (font * 1.7 + SAID.gap))
    let line = 1
    let x = 0
    shown = 0
    for (const text of texts) {
      // Rosto, folga e o texto; o "+3" do fim também precisa de lugar.
      const w = Math.min(SAID.w, font * 1.7 + 22 + text.length * font * 0.56) + SAID.gap
      if (x + w > SAID.w + SAID.gap) { line++; x = 0 }
      if (line > lines || (line === lines && shown < texts.length - 1 && x + w > SAID.w - 60)) break
      x += w
      shown++
    }
    if (shown === texts.length) return { font, shown }
  }
  return { font: 20, shown }
}

function Round({ game, played, onSound }: { game: GameState; played: Top10Act | null; onSound: TvSceneProps['onSound'] }) {
  const { players, pendingAnswer: pending, answers } = game
  const lives = game.livesByPlayer ?? {}
  const seconds = useSecondsLeft(game.turnExpiresAt)
  const hurry = seconds !== null && seconds > 0 && seconds <= 5
  useEffect(() => { if (hurry) onSound('tique') }, [hurry, seconds, onSound])

  const turn = personOf(players, game.currentTurnPlayerId)
  const author = pending && personOf(players, pending.playerId)
  const proven = answers.filter((a) => a.challenged && a.valid)
  const others = answers.filter((a) => !(a.challenged && a.valid) && !(pending && a === answers.at(-1))).reverse()
  const { font, shown } = fitSaid(others.map((a) => a.text))
  const fresh = played?.kind === 'doubt' ? played.order : null
  const title = game.top10Title ?? ''

  return (
    <>
      <header className="t10-head">
        <p>Top 10{(game.top10ListNumber ?? 1) > 1 && `, lista ${game.top10ListNumber}`} · {proven.length} de {SLOTS} provadas</p>
        <h1 style={{ fontSize: fitText(title, 830, 104, 78) }}>{title}</h1>
      </header>
      <div className={`t10-turn ${hurry ? 'is-hurry' : ''}`} key={game.currentTurnPlayerId} style={plate(turn.color)}>
        <TvMedal person={turn} size={76} />
        <p>Vez de<strong style={{ fontSize: fitText(turn.nick, seconds === null ? 190 : 126, 40, 34) }}>{turn.nick}</strong></p>
        {seconds !== null && <b role="timer">{seconds}</b>}
      </div>

      <ul className="t10-slots" aria-label="A lista">
        {Array.from({ length: SLOTS }, (_, i) => {
          const a = proven[i]
          const p = a && personOf(players, a.playerId)
          return (
            <li key={i} className={a ? `is-open ${a.order === fresh ? 'is-new' : ''}` : undefined}>
              <GameCardBack modeId="top10-duvido" />
              {p && (
                <div style={plate(p.color)}>
                  <TvMedal person={p} size={54} />
                  <span style={{ fontSize: fitText(a.text, 122, 82, 28) }}>{a.text}</span>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <section className="t10-now" aria-live="polite">
        {pending && author ? (
          <div className="t10-card" key={answers.at(-1)?.order}>
            <header><TvMedal person={author} size={104} /><p><b>{author.nick}</b> disse</p></header>
            <h2 style={{ fontSize: fitText(pending.text, 390, 128, 70) }}>{pending.text}</h2>
            <p>Alguém duvida?</p>
          </div>
        ) : (
          <div className="t10-card is-empty" key={`vez-${game.currentTurnPlayerId}`}>
            <h2 style={{ fontSize: fitText(`${turn.nick}, diz um item da lista`, 380, 230, 58) }}>{turn.nick}, diz um item da lista</h2>
          </div>
        )}
      </section>

      {others.length > 0 && (
        <ul className="t10-said" style={{ fontSize: font }} aria-label="Já disseram">
          {others.slice(0, shown).map((a) => <Said key={a.order} answer={a} players={players} size={Math.round(font * 1.5)} />)}
          {shown < others.length && <li className="is-more">+{others.length - shown}</li>}
        </ul>
      )}

      <Seats
        people={Object.keys(lives).map((id) => players.find((p) => p.id === id)).filter((p): p is Player => !!p)}
        lives={lives} turnId={game.currentTurnPlayerId}
        hurtId={played && 'loserId' in played ? played.loserId : null}
      />
    </>
  )
}

function Said({ answer, players, size }: { answer: Top10Answer; players: Player[]; size: number }) {
  const p = personOf(players, answer.playerId)
  return (
    <li className={answer.challenged ? 'is-bluff' : undefined} style={plate(p.color)}>
      <TvMedal person={p} size={size} /><span>{answer.text}</span>
    </li>
  )
}

function Seats({ people, lives, turnId, hurtId }: { people: Player[]; lives: Record<string, number>; turnId: string | null; hurtId: string | null }) {
  const cols = people.length <= 6 ? people.length : Math.ceil(people.length / 2)
  return (
    <ul className={`t10-seats ${people.length > 6 ? 'is-many' : ''}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, ${people.length > 6 ? 230 : 290}px))` }} aria-label="Vidas">
      {people.map((p) => {
        const left = lives[p.id] ?? 0
        const state = left <= 0 ? `is-out ${p.id === hurtId ? 'is-leaving' : ''}` : p.id === turnId ? 'is-turn' : ''
        return (
          <li key={p.id} className={state} style={plate(p.color)}>
            <TvMedal person={p} size={people.length > 6 ? 50 : people.length > 4 ? 68 : 76} />
            <div>
              <strong style={people.length > 4 && people.length <= 6 && p.nick.length > 8 ? { fontSize: 21 } : undefined}>{p.nick}</strong>
              {left > 0 ? <Hearts left={left} /> : <small>Fora</small>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Hearts({ left, broken = false }: { left: number; broken?: boolean }) {
  return (
    <span className="t10-hearts" role="img" aria-label={left === 1 ? '1 vida' : `${left} vidas`}>
      {Array.from({ length: left }, (_, i) => <Heart key={i} fill="currentColor" />)}
      {broken && <BrokenHeart size={104} delay={BREAK_MS} />}
    </span>
  )
}

/* ── Os avisos em tela cheia ── */

function LiveAct({ act, game, onSound }: { act: Top10Act; game: GameState; onSound: TvSceneProps['onSound'] }) {
  // O último passo fica na tela até a fila andar.
  const [step] = useSteps(ACT_STEPS[act.kind].slice(0, -1))
  const seconds = useSecondsLeft(game.turnExpiresAt)
  const turn = personOf(game.players, game.currentTurnPlayerId)
  return (
    <>
      <ActView act={act} step={step} game={game} onSound={onSound} />
      {/* A resposta já está liberada no celular: o tempo aparece aqui também. */}
      <div className="t10-next" style={plate(turn.color)}><TvMedal person={turn} size={48} /> Vez de {turn.nick}{seconds !== null && <b>{seconds}</b>}</div>
    </>
  )
}

function ActView({ act, step, game, onSound }: { act: Top10Act; step: number; game: GameState; onSound: TvSceneProps['onSound'] }) {
  const { players } = game
  const valid = act.kind === 'doubt' && act.valid
  const loserId = act.kind === 'doubt' || act.kind === 'miss' ? act.loserId : null
  useEffect(() => {
    if (act.kind === 'doubt' && step === 0) return punchSound(onSound)
    if (act.kind === 'doubt') onSound(step === 1 ? 'suspense' : valid ? 'leva' : 'rasgou')
    else onSound(act.kind === 'miss' ? 'rasgou' : act.kind === 'newList' ? 'premio' : 'leva')
    if (loserId && (act.kind === 'miss' || step === 2)) return heartSound(onSound)
  }, [act.kind, loserId, step, valid, onSound])

  if (act.kind === 'newList') {
    return (
      <div className="t10-act is-true" aria-live="polite">
        <p>Saíram os 10! A próxima lista é</p>
        <h1 style={{ fontSize: fitText(game.top10Title ?? '', 1100, 300, 100) }} className="t10-theme">{game.top10Title}</h1>
      </div>
    )
  }
  if (act.kind === 'complete') {
    const p = personOf(players, act.authorId)
    return (
      <div className="t10-act is-true" aria-live="polite">
        <TvMedal person={p} size={190} />
        <p>{p.nick} disse</p>
        <h1 style={{ fontSize: fitText(act.text, 1100, 230, 120) }}>{act.text}</h1>
        <p>Saíram os 10 da lista!</p>
      </div>
    )
  }
  if (act.kind === 'miss') {
    const p = act.loserId ? personOf(players, act.loserId) : null
    return (
      <div className="t10-act is-false" aria-live="polite">
        <Hourglass size={90} strokeWidth={2.4} aria-hidden />
        <h1 style={{ fontSize: 100 }}>{p ? 'Não respondeu!' : 'Acabou!'}</h1>
        {p && <Loser id={act.loserId!} game={game} />}
      </div>
    )
  }
  const author = personOf(players, act.authorId)
  const challenger = act.challengerId ? personOf(players, act.challengerId) : null
  if (step === 0) {
    return (
      <div className="t10-act is-shout" role="alert">
        <h1>DUVIDO!</h1>
        <div className="t10-duel">
          {challenger && <TvMedal person={challenger} size={200} />}
          <Burst size={400} delay={PUNCH_MS} style={{ left: challenger ? 590 : '50%' }} />
          {challenger && <Punch color={challenger.color} />}
          <div className="t10-hit">
            <div style={plate(author.color)}>
              <TvMedal person={author} size={130} />
              <strong style={{ fontSize: fitText(act.text, 230, 150, 52) }}>{act.text}</strong>
            </div>
          </div>
        </div>
        <p>{challenger ? <><b>{challenger.nick}</b> duvida de <b>{author.nick}</b></> : <>Duvidaram de <b>{author.nick}</b></>}</p>
      </div>
    )
  }
  const lit = provenBefore(game, act.order)
  const text = <h1 style={{ fontSize: fitText(act.text, 1100, 210, 120) }}>{act.text}</h1>
  if (step === 1) {
    return (
      <div className="t10-act is-tense">
        <TvMedal person={author} size={140} />
        <p>{author.nick} disse</p>
        {text}
        <p>{challenger ? `${challenger.nick} duvida. Será que tá na lista?` : 'Será que tá na lista?'}</p>
        <Lamps lit={lit} seeking size={62} />
      </div>
    )
  }
  const why = valid ? '' : act.repeated === undefined ? ': fora da lista ou repetida' : act.repeated ? ': já tinham falado' : ': fora da lista'
  return (
    <div className={`t10-act is-verdict ${valid ? 'is-true' : 'is-false'}`} aria-live="polite">
      <h1 style={{ fontSize: 140 }}>{valid ? 'Tá na lista!' : 'Não valeu!'}</h1>
      {/* Numa linha só: a resposta comprida encolhe. */}
      <p className="t10-said-it" style={{ fontSize: Math.min(38, 1100 / ((act.text.length + why.length + 2) * 0.55)) }}><b>{act.text}</b>{why}</p>
      <Lamps lit={lit + (valid ? 1 : 0)} hit={valid} size={52} />
      <div className="t10-result">
        {act.loserId && <Loser id={act.loserId} game={game} did={valid ? 'Duvidou, errou e' : 'Errou e'} />}
        {(valid || challenger) && <Right person={valid ? author : challenger!} text={valid ? 'Falou certo' : 'Duvidou certo'} />}
      </div>
    </div>
  )
}

function Right({ person, text }: { person: Pick<Player, 'nick' | 'color'>; text: string }) {
  return (
    <div className="t10-right" style={plate(person.color)}>
      <TvMedal person={person} size={96} />
      <div><strong style={{ fontSize: fitText(person.nick, 200, 42, 36) }}>{person.nick}</strong><span>{text}</span></div>
    </div>
  )
}

function Loser({ id, game, did }: { id: string; game: GameState; did?: string }) {
  const p = personOf(game.players, id)
  const left = game.livesByPlayer?.[id] ?? 0
  return (
    <div className={`t10-loser ${left <= 0 ? 'is-last' : ''}`} style={plate(p.color)}>
      <TvMedal person={p} size={150} />
      <div>
        <strong style={{ fontSize: fitText(p.nick, 430, 60, 54, 30) }}>{p.nick}</strong>
        <Hearts left={left} broken />
        <span>{left <= 0 ? (did ? `${did} tá fora` : 'Perdeu a última vida e tá fora') : did ? `${did} perdeu uma vida` : 'Perdeu uma vida'}</span>
      </div>
    </div>
  )
}

/* ── O fim ── */

const NO_STEPS: number[] = []
const crown = () => <Crown className="t10-crown" fill="var(--card)" color="#141414" strokeWidth={1.8} aria-hidden />

function End({ game, result, opening, resumed, onSound }: {
  game: GameState
  result: NonNullable<GameState['result']>
  opening: Top10Act | null
  resumed: boolean
  onSound: TvSceneProps['onSound']
}) {
  const { players } = game
  const reveal = result.top10Reveal
  const targets = [...(reveal?.targets ?? [])].sort((a, b) => a.rank - b.rank)
  const before = opening ? ACT_STEPS[opening.kind] : NO_STEPS
  const steps = [...before, ...listSteps(targets.length)]
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const open = Math.max(0, step - before.length)
  const crowned = step >= steps.length
  const acting = !!opening && step < before.length
  const winners = players.filter((p) => result.winnerPlayerIds?.includes(p.id))
  const hasWinner = winners.length > 0

  useEffect(() => { if (!resumed && !acting && open > 0 && !crowned) onSound('aberto') }, [acting, open, crowned, resumed, onSound])
  useEffect(() => {
    if (resumed || !crowned) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { x: 0.25, y: 0.5 }, colors: ['#FFD02B', '#FFFFFF', '#141414', '#EA5A41'] })
  }, [crowned, hasWinner, resumed, onSound])

  if (acting) return <ActView act={opening} step={step} game={game} onSound={onSound} />

  const finderOf = (id: string) => {
    const hit = reveal?.log.find((a) => a.matchedItem === id && a.valid)
    return hit ? personOf(players, hit.playerId) : null
  }
  const current = targets[targets.length - open]
  const finder = current && finderOf(current.id)
  const names = winners.length > 3 ? `${winners.length} pessoas` : listNames(winners.map((p) => p.nick))

  return (
    <>
      <section className="t10-end" aria-live="polite">
        {crowned ? (
          <div className="t10-winner">
            {hasWinner && <TvCrowd people={winners} width={430} height={300} max={220} badge={crown} />}
            <h1 style={{ fontSize: fitText(`${names} venceram!`, 420, 150, 66) }}>{hasWinner ? `${names} ${winners.length > 1 ? 'venceram' : 'venceu'}!` : 'Empate!'}</h1>
            <p>{top10Reason(result.reason, winners)}</p>
          </div>
        ) : (
          <>
            <p>A lista era</p>
            <h2 style={{ fontSize: fitText(reveal?.title ?? '', 420, 160, 54) }}>{reveal?.title}</h2>
            {current && (
              <div className="t10-item" key={current.id}>
                <b>{current.rank}º</b>
                {finder ? <><TvMedal person={finder} size={150} /><strong>{finder.nick} acertou</strong></> : <strong className="is-none">Ninguém falou</strong>}
              </div>
            )}
          </>
        )}
      </section>
      <ol className="t10-list" aria-label="A lista">
        {targets.map((t, i) => {
          if (i < targets.length - open) return <li key={t.id}><b>{t.rank}</b></li>
          const p = finderOf(t.id)
          return (
            <li key={t.id} className={`is-open ${p ? 'is-found' : ''}`} style={p ? plate(p.color) : undefined}>
              <b>{t.rank}</b>
              <div><strong style={{ fontSize: fitText(t.names[0], p ? 410 : 610, 30, 26) }}>{t.names[0]}</strong>{t.value && <small>{t.value}</small>}</div>
              {p && <span><TvMedal person={p} size={42} />{p.nick}</span>}
            </li>
          )
        })}
      </ol>
    </>
  )
}
