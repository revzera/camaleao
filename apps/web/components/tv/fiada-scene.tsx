'use client'

import { useEffect, type CSSProperties } from 'react'
import { Check, Crown } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { Player } from '@/components/game/game-types'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { baitSounds } from '@/components/game/modes/conversa-fiada/bait'
import { CROWDED, Fished, LiarNose, fooledAll } from '@/components/game/modes/conversa-fiada/bait'
import type { FiadaRound, FiadaState } from '@/lib/game/modes/conversa-fiada'
import { gainsOf } from '@/lib/game/modes/conversa-fiada-rules'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { layCards, tiltOf, type CardSpot } from './fiada-layout'
import { fiadaEndSteps, fiadaRoundSteps, revealAt, revealScenes } from './fiada-timing'
import { fitText } from './fit'
import { TvCrowd, TvMedal, whoStyle } from './tv-person'
import { TvRanking } from './tv-ranking'
import './fiada-scene.css'

export function TvFiada({ game, resumed, onSound }: TvSceneProps) {
  const { fiada, players, phase, result } = game
  if (!fiada) return null
  const common = { fiada, players, resumed, onSound }
  if (phase === 'reveal' && result) return <End {...common} winnerIds={result.winnerPlayerIds ?? []} reason={result.reason} />
  // Cada etapa de cada palavra remonta: cada uma tem a própria animação.
  if (phase === 'roundReveal' && fiada.lastRound) return <Reveal key={fiada.moment} {...common} round={fiada.lastRound} />
  if (phase === 'cardVoting') return <Voting key={fiada.moment} {...common} expiresAt={game.turnExpiresAt} />
  return <Writing key={fiada.moment} {...common} expiresAt={game.turnExpiresAt} />
}

type Common = Pick<TvSceneProps, 'resumed' | 'onSound'> & { fiada: FiadaState; players: Player[] }

const TICK_SEC = 5
function Clock({ expiresAt, onSound }: { expiresAt: number | null; onSound: TvSceneProps['onSound'] }) {
  const seconds = useSecondsLeft(expiresAt)
  const hurry = seconds !== null && seconds <= TICK_SEC
  useEffect(() => { if (hurry && seconds > 0) onSound('tique') }, [hurry, seconds, onSound])
  return seconds === null ? null : <b className={`tvf-clock ${hurry ? 'is-hurry' : ''}`} role="timer">{seconds}</b>
}

/** Letra que faz a palavra caber na largura, numa linha só. */
const wordFont = (word: string, width: number, max: number) => Math.min(max, Math.floor(width / (word.length * 0.57)))

function Writing({ fiada, players, expiresAt, resumed, onSound }: Common & { expiresAt: number | null }) {
  useEffect(() => { if (!resumed) onSound('carta') }, [resumed, onSound])
  const people = players.filter((p) => fiada.activePlayerIds.includes(p.id))
  return (
    <>
      <p className="tvf-round">Palavra {fiada.roundNumber} de {fiada.roundCount}</p>
      <Clock expiresAt={expiresAt} onSound={onSound} />
      <div className={`tvf-giant ${resumed ? '' : 'is-new'}`}>
        <h1 style={{ fontSize: wordFont(fiada.word, 1184, 216) }}>{fiada.word}</h1>
        <p>{fiada.kind}</p>
      </div>
      <p className="tvf-call">Inventem a definição no celular <b>{fiada.doneIds.length} de {people.length} escreveram</b></p>
      <div className="tvf-crowd">
        <TvCrowd
          people={people} width={1184} height={236} max={136}
          badge={(p) => fiada.doneIds.includes(p.id) && <span className="tv-crown" title="Já escreveu"><Check strokeWidth={4} /></span>}
        />
      </div>
    </>
  )
}

/** A área da mesa onde as cartas caem. */
const BOARD = { w: 1184, h: 508 }

const cardStyle = (spot: CardSpot, i: number, delay: number | undefined): CSSProperties => ({
  left: spot.x, top: spot.y, width: spot.w, height: spot.h, rotate: `${tiltOf(i)}deg`, animationDelay: delay === undefined ? undefined : `${delay}s`,
})

function Voting({ fiada, players, expiresAt, resumed, onSound }: Common & { expiresAt: number | null }) {
  useEffect(() => { if (!resumed) onSound('votacao') }, [resumed, onSound])
  const options = fiada.options ?? []
  const { font, spots } = layCards(options.map((o) => o.text), BOARD.w, BOARD.h)
  const voters = players.filter((p) => fiada.expectedIds.includes(p.id))
  return (
    <>
      <header className="tvf-head">
        <div>
          <h1 style={{ fontSize: wordFont(fiada.word, 440, 72) }}>{fiada.word}</h1>
          <p>Qual é a verdadeira?</p>
        </div>
        <ul aria-label={`${fiada.doneIds.length} de ${voters.length} votaram`}>
          {voters.map((p) => {
            const voted = fiada.doneIds.includes(p.id)
            return (
              <li key={p.id} className={voted ? 'is-done' : undefined} title={voted ? `${p.nick} já votou` : p.nick}>
                <TvMedal person={p} size={voters.length > 6 ? 42 : 58} />
                {voted && <Check strokeWidth={4.5} aria-hidden />}
              </li>
            )
          })}
        </ul>
        <Clock expiresAt={expiresAt} onSound={onSound} />
      </header>
      <ol className={`tvf-board ${resumed ? '' : 'is-dealing'}`} style={{ fontSize: font }}>
        {options.map((o, i) => <li key={o.number} style={cardStyle(spots[i], i, i * 0.14)}><b>{o.number}</b><span>{o.text}</span></li>)}
      </ol>
    </>
  )
}

const present = (ids: string[], players: Player[]) => ids.map((id) => players.find((p) => p.id === id)).filter((p): p is Player => !!p)

type Option = FiadaRound['options'][number]

/** As mentiras em que ninguém caiu despencam juntas, cada uma com o dono. */
function Duds({ duds, open, players }: { duds: Option[]; open: boolean; players: Player[] }) {
  const { font, spots } = layCards(duds.map((o) => o.text), BOARD.w, BOARD.h, 50)
  return (
    <>
      <h1 className="tvf-duds-title">{open ? 'Essas não enganaram ninguém' : 'E estas aqui?'}</h1>
      <ol className={`tvf-board ${open ? 'is-falling' : 'is-dealing'}`} style={{ fontSize: font }} aria-live="polite">
        {duds.map((o, i) => {
          const authors = present(o.authorIds, players)
          return (
            <li key={`${o.number}${open}`} style={cardStyle(spots[i], i, i * 0.09)}>
              <b>{o.number}</b>
              <span>{o.text}</span>
              {open && (
                <em>
                  {authors.slice(0, 2).map((p) => <i key={p.id} style={whoStyle(p.color)}><TvMedal person={p} size={42} /><u>{p.nick}</u></i>)}
                  {authors.length > 2 && ` e mais ${authors.length - 2}`}
                  {authors.length === 0 && 'Quem saiu'}
                </em>
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}

const FELL = { height: 206, max: 150 }
/** Muita gente: a carta sobe e encolhe, pra sobrar altura até os botões da TV. */
const FELL_CROWDED = { height: 240, max: 150 }
/** A carta encolhe quando o nariz atravessa, pra ponta aparecer. */
const LIE = { width: 792, pierced: 716 }
/** Até onde vai o nariz do dono sozinho, em rostos: a carta, ou depois dela. */
const NOSE_REACH = 1.27
const NOSE_THROUGH = 4.36

/** A mentira aberta: o dono pula de trás da carta, o nariz dele cresce e quem
 *  caiu sobe fisgado. `all`: caiu a sala inteira. */
function LieOpen({ option, all, players }: { option: Option; all: boolean; players: Player[] }) {
  const authors = present(option.authorIds, players)
  const fooled = present(option.voterIds, players)
  const count = option.voterIds.length
  const huge = all && authors.length === 1
  const crowded = fooled.length >= CROWDED
  const width = huge ? LIE.pierced : LIE.width
  return (
    <div className={`tvf-quake ${crowded ? 'is-crowded' : ''}`} aria-live="polite">
      <div className={`tvf-author ${authors.length === 1 ? 'is-alone' : ''}`}>
        <TvCrowd
          people={authors} width={360} height={470} max={264}
          badge={(p) => count > 0 && <><b className="tv-score">+{count}</b><LiarNose person={p} fooled={count} huge={huge} reach={huge ? NOSE_THROUGH : NOSE_REACH} /></>}
        />
        {authors.length === 0 && <p>Quem inventou já saiu</p>}
      </div>
      <article className="tvf-card is-lie" style={{ width }}>
        <b className="tvf-number">{option.number}</b>
        <p style={{ fontSize: fitText(option.text, width - 202, crowded ? 150 : 180, 60, 32) }}>{option.text}</p>
        <strong className="tvf-stamp">Mentira!</strong>
      </article>
      <section className="tvf-fell" style={{ width }}>
        <h2>{!count ? 'Ninguém caiu nessa' : all ? 'Todo mundo caiu!' : count === 1 ? 'Caiu nessa' : 'Caíram nessa'}</h2>
        <Fished people={fooled} width={width} {...(crowded ? FELL_CROWDED : FELL)} />
      </section>
    </div>
  )
}

/** A mesa inteira muda de cor pra festa da verdadeira. */
function TruthOpen({ word, option, players }: { word: string; option: Option; players: Player[] }) {
  const groups = [
    { title: 'Sabia e escreveu', people: present(option.authorIds, players) },
    { title: option.voterIds.length > 1 ? 'Acharam' : 'Achou', people: present(option.voterIds, players) },
  ].filter((g) => g.people.length)
  const total = groups.reduce((n, g) => n + g.people.length, 0)
  /** Cada grupo leva um pedaço da largura, sem espremer quem é um só. */
  const widths = groups.map((g) => (groups.length === 1 ? 1184 : 250 + (684 * g.people.length) / total))
  return (
    <div className="tvf-truth" aria-live="polite">
      <div className="tvf-flood" />
      <h1 style={{ fontSize: wordFont(word, 760, 88) }}>{word}</h1>
      <article className="tvf-card is-truth">
        <b className="tvf-number">{option.number}</b>
        <p style={{ fontSize: fitText(option.text, 900, 160, 76, 40) }}>{option.text}</p>
        <strong className="tvf-stamp">Verdadeira!</strong>
      </article>
      <div className="tvf-found">
        {groups.length === 0 && <h2 className="is-none">Ninguém achou. Hoje a mentira ganhou!</h2>}
        {groups.map((g, i) => (
          <section key={g.title}>
            <h2>{g.title}</h2>
            <TvCrowd people={g.people} width={widths[i]} height={218} max={150} badge={() => <b className="tv-score">+2</b>} />
          </section>
        ))}
      </div>
    </div>
  )
}

function Scores({ fiada, round, players }: Pick<Common, 'fiada' | 'players'> & { round: FiadaRound }) {
  const people = players.filter((p) => fiada.activePlayerIds.includes(p.id)).sort((a, b) => fiada.scores[b.id] - fiada.scores[a.id])
  const truth = round.options.find((o) => o.truth)!
  return (
    <>
      <div className="tvf-answer">
        <h1 style={{ fontSize: wordFont(round.word, 490, 92) }}>{round.word}</h1>
        <p>{truth.text}</p>
      </div>
      <div className={`tvf-scores ${people.length > 9 ? 'is-full' : ''}`}>
        <TvRanking
          label="Pontos" people={people} many={false} lit={people.filter((p) => round.gains[p.id]).map((p) => p.id)}
          value={(id) => <>{gainsOf(round, id).map(({ why, points }) => <i key={why}>+{points} {why}</i>)}<u>{fiada.scores[id]}</u></>}
        />
      </div>
    </>
  )
}

function Reveal({ fiada, round, players, resumed, onSound }: Common & { round: FiadaRound }) {
  const scenes = revealScenes(round)
  const steps = fiadaRoundSteps(round)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const { shown, open, done } = revealAt(step, scenes.length)
  const scene = scenes[Math.max(0, shown)]
  const [option] = scene
  const { truth } = option
  const fooled = option.voterIds.length
  useEffect(() => {
    if (resumed || done) return
    if (step === 0) onSound('suspense')
    else if (!open) onSound(truth ? 'suspense' : 'carta')
    else {
      onSound(truth ? 'leva' : 'rasgou')
      if (!truth) return baitSounds(fooled, onSound)
    }
  }, [step, open, done, truth, fooled, resumed, onSound])
  const party = truth && open && !done && !resumed
  useEffect(() => {
    if (!party) return
    for (const x of [0, 1]) {
      confetti({ disableForReducedMotion: true, particleCount: 110, angle: x ? 120 : 60, spread: 65, startVelocity: 60, origin: { x, y: 0.75 }, colors: ['#96307C', '#FFD02B', '#1E8F76', '#141414'] })
    }
  }, [party])

  if (done) return <Scores fiada={fiada} round={round} players={players} />
  if (shown < 0) return <div className="tv-center tvf-intro"><h1>{round.word}</h1><p>Quem caiu em quê?</p></div>
  if (scene.length > 1) return <Duds duds={scene} open={open} players={players} />
  if (truth && open) return <TruthOpen word={round.word} option={option} players={players} />
  const past = new Set(scenes.slice(0, shown).flat().map((o) => o.number))
  return (
    <>
      <header className="tvf-head">
        <h1 style={{ fontSize: wordFont(round.word, 440, 64) }}>{round.word}</h1>
        <ol className="tvf-tiles" aria-hidden>
          {round.options.map((o) => <li key={o.number} className={o === option ? 'is-now' : past.has(o.number) ? 'is-out' : undefined}>{o.number}</li>)}
        </ol>
      </header>
      {open ? <LieOpen key={option.number} option={option} all={fooledAll(round, option)} players={players} /> : (
        <>
          <article key={option.number} className="tvf-card" aria-live="polite">
            <b className="tvf-number">{option.number}</b>
            <p style={{ fontSize: fitText(option.text, 920, 260, 84, 40) }}>{option.text}</p>
          </article>
          <p className="tvf-tease">{truth ? 'Então a verdadeira é...' : !fooled ? 'Alguém caiu nessa?' : fooled === 1 ? 'Um voto. De quem é essa?' : `${fooled} votos! De quem é essa?`}</p>
        </>
      )}
    </>
  )
}

const PODIUM = { width: 780, faces: [262, 180, 180], max: [230, 124, 124], blocks: [184, 138, 106] }

function End({ fiada, players, resumed, onSound, winnerIds, reason }: Common & { winnerIds: string[]; reason: string }) {
  const { bestLie, scores } = fiada
  const steps = fiadaEndSteps(!!bestLie)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const lieSteps = bestLie ? 1 : 0
  const rows = players.filter((p) => fiada.activePlayerIds.includes(p.id)).sort((a, b) => scores[b.id] - scores[a.id])
  const hasWinner = winnerIds.length > 0
  // Do primeiro ao terceiro; quem empata divide o degrau.
  const places = hasWinner ? [...new Set(rows.map((p) => scores[p.id]))].slice(0, 3).map((score) => rows.filter((p) => scores[p.id] === score)) : []
  /** Dois em primeiro: o próximo é o terceiro, como na classificação. */
  const rankOf = (group: Player[]) => rows.filter((p) => scores[p.id] > scores[group[0].id]).length + 1
  const up = step - lieSteps
  const crowned = step >= steps.length

  useEffect(() => {
    if (resumed) return
    if (up < 0) onSound('premio')
    else if (up > 0 && !crowned) onSound('aberto')
  }, [up, crowned, resumed, onSound])
  useEffect(() => {
    if (resumed || !crowned || !hasWinner) return
    onSound('coroa')
    confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#FBE7B2', '#FFD02B', '#FFFFFF', '#141414'] })
  }, [crowned, hasWinner, resumed, onSound])

  if (up < 0 && bestLie) {
    const authors = present(bestLie.authorIds, players)
    const count = bestLie.fooledIds.length
    return (
      <div className="tvf-night" aria-live="polite">
        <p>A mentira da noite, na palavra <b>{bestLie.word}</b></p>
        <h1 style={{ fontSize: fitText(bestLie.text, 1080, 170, 84, 44) }}>{bestLie.text}</h1>
        <div className="tvf-night-author"><TvCrowd people={authors} width={420} height={360} max={260} badge={(p) => <LiarNose person={p} fooled={count} first={1400} />} /></div>
        <section>
          <h2>Enganou {count} {count === 1 ? 'pessoa' : 'pessoas'}</h2>
          <TvCrowd people={present(bestLie.fooledIds, players)} width={700} height={260} max={150} />
        </section>
      </div>
    )
  }

  const weights = places.map((g, i) => (i === 0 ? Math.min(5, g.length * 1.4 + 1.2) : Math.ceil(Math.sqrt(g.length)) + 0.6))
  const unit = PODIUM.width / Math.max(6, weights.reduce((a, b) => a + b, 0))
  const names = rows.filter((p) => winnerIds.includes(p.id)).map((p) => p.nick)
  return (
    <>
      <header className="tvf-winner">
        <h1>{!hasWinner ? 'Ninguém fez ponto' : crowned ? listNames(names) : 'E a melhor lábia é...'}</h1>
        {crowned && hasWinner && <p>{reason}</p>}
      </header>
      <ol className="tvf-podium" style={{ width: PODIUM.width }}>
        {[1, 0, 2].filter((i) => places[i]).map((i) => {
          const width = Math.floor(weights[i] * unit)
          // O terceiro sobe primeiro; o primeiro, por último.
          const visible = up >= 3 - i
          return (
            <li key={i} className={visible ? 'is-up' : undefined} style={{ width }} aria-hidden={!visible}>
              <TvCrowd
                people={places[i]} width={width} height={PODIUM.faces[i]} max={PODIUM.max[i]} className={() => (i === 0 ? 'is-crowned' : '')}
                badge={() => i === 0 && <Crown className="tvf-crown" fill="var(--card)" color="#141414" strokeWidth={1.6} aria-label="Ganhou" />}
              />
              <div style={{ height: PODIUM.blocks[i] }}><b>{rankOf(places[i])}º</b><span>{scores[places[i][0].id]} {scores[places[i][0].id] === 1 ? 'ponto' : 'pontos'}</span></div>
            </li>
          )
        })}
      </ol>
      {crowned && <div className="tv-side tvf-side"><TvRanking label="Pontos" people={rows} value={(id) => scores[id]} lit={winnerIds} /></div>}
    </>
  )
}
