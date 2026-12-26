'use client'

import { useEffect } from 'react'
import { Check } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { Player } from '@/components/game/game-types'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import type { FiadaRound, FiadaState } from '@/lib/game/modes/conversa-fiada'
import { listNames } from '@/lib/game/modes/amigo-da-onca-awards'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { fiadaEndSteps, fiadaRoundSteps, revealAt, revealOrder } from './fiada-timing'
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

/** Colunas e letra dos cartões, pelo tanto de definições. O pior caso é 13
 *  definições de 80 letras. */
function boardFit(count: number): { cols: number; font: number } {
  if (count <= 4) return { cols: 2, font: 38 }
  if (count <= 6) return { cols: 2, font: 32 }
  if (count <= 9) return { cols: 3, font: 25 }
  return { cols: 3, font: count <= 12 ? 23 : 20 }
}

function Voting({ fiada, players, expiresAt, resumed, onSound }: Common & { expiresAt: number | null }) {
  useEffect(() => { if (!resumed) onSound('votacao') }, [resumed, onSound])
  const options = fiada.options ?? []
  const { cols, font } = boardFit(options.length)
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
      <ol className="tvf-board" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, fontSize: font }}>
        {options.map((o, i) => (
          <li key={o.number} style={{ animationDelay: resumed ? undefined : `${i * 0.09}s` }} className={resumed ? undefined : 'is-new'}>
            <b>{o.number}</b><span>{o.text}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

/** Etiquetas de gente, com o nome sempre junto do rosto. */
function Chips({ ids, players, max = ids.length }: { ids: string[]; players: Player[]; max?: number }) {
  const known = ids.map((id) => players.find((p) => p.id === id)).filter((p): p is Player => !!p)
  const extra = known.length - max
  return (
    <span className="tvf-chips">
      {known.slice(0, max).map((p) => (
        <span key={p.id} style={whoStyle(p.color)}><TvMedal person={p} size={50} /><b>{p.nick}</b></span>
      ))}
      {extra > 0 && <span className="is-gone">e mais {extra}</span>}
      {known.length < ids.length && <span className="is-gone">Quem saiu</span>}
    </span>
  )
}

function Reveal({ fiada, round, players, resumed, onSound }: Common & { round: FiadaRound }) {
  const order = revealOrder(round)
  const steps = fiadaRoundSteps(round)
  const [now] = useSteps(steps)
  const step = resumed ? steps.length : now
  const { shown, open, done } = revealAt(step, order.length)
  const option = order[Math.max(0, shown)]
  const { truth, voterIds, authorIds } = option
  const fooled = voterIds.length
  useEffect(() => {
    if (resumed || done) return
    if (step === 0) onSound('suspense')
    else if (!open) onSound(truth ? 'suspense' : 'carta')
    else onSound(truth ? 'leva' : fooled ? 'rasgou' : 'aberto')
  }, [step, open, done, truth, fooled, resumed, onSound])

  const answer = order[order.length - 1]
  if (done) {
    const people = players.filter((p) => fiada.activePlayerIds.includes(p.id)).sort((a, b) => fiada.scores[b.id] - fiada.scores[a.id])
    return (
      <>
        <div className="tvf-answer">
          <h1 style={{ fontSize: wordFont(round.word, 600, 104) }}>{round.word}</h1>
          <p>{answer.text}</p>
          <h2>{answer.voterIds.length + answer.authorIds.length ? 'Sabiam ou acharam' : 'Ninguém achou a verdadeira'}</h2>
          <Chips ids={[...answer.authorIds, ...answer.voterIds]} players={players} max={6} />
        </div>
        <div className="tvf-scores">
          <TvRanking
            label="Pontos" people={people} many={people.length > 9} lit={people.filter((p) => round.gains[p.id]).map((p) => p.id)}
            value={(id) => <>{!!round.gains[id] && <i>+{round.gains[id]}</i>}{fiada.scores[id]}</>}
          />
        </div>
      </>
    )
  }

  if (shown < 0) return <div className="tv-center tvf-intro"><h1>{round.word}</h1><p>Quem caiu em quê?</p></div>
  return (
    <>
      <header className="tvf-head">
        <h1 style={{ fontSize: wordFont(round.word, 440, 64) }}>{round.word}</h1>
        <ol className="tvf-tiles" aria-hidden>
          {round.options.map((o) => {
            const at = order.indexOf(o)
            return <li key={o.number} className={at === shown ? 'is-now' : at < shown ? 'is-out' : undefined}>{o.number}</li>
          })}
        </ol>
      </header>
      <article key={option.number} className={`tvf-card ${open ? (truth ? 'is-truth' : 'is-lie') : ''}`} aria-live="polite">
        <b className="tvf-number">{option.number}</b>
        <p style={{ fontSize: option.text.length > 48 ? 52 : 66 }}>{option.text}</p>
        {open && <strong className="tvf-stamp">{truth ? 'Verdadeira!' : 'Mentira!'}</strong>}
        {open && authorIds.length > 0 && <div className="tvf-by"><span>{truth ? 'Sabia e escreveu:' : 'Quem inventou:'}</span><Chips ids={authorIds} players={players} max={3} /></div>}
      </article>
      <section className="tvf-fell">
        <h2>{!fooled ? (truth ? (open ? 'Ninguém achou' : 'Então a verdadeira é...') : 'Ninguém caiu nessa')
          : !open ? (fooled === 1 ? 'Só um voto' : `${fooled} votos`) : truth ? 'Acharam a verdadeira' : fooled === 1 ? 'Caiu nessa' : 'Caíram nessa'}</h2>
        <Chips ids={voterIds} players={players} />
      </section>
    </>
  )
}

const PODIUM = { width: 780, faces: 190, blocks: [230, 165, 116] }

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
    const authors = players.filter((p) => bestLie.authorIds.includes(p.id))
    return (
      <div className="tv-center tvf-lie" aria-live="polite">
        <p>A mentira da noite</p>
        <h1 style={{ fontSize: bestLie.text.length > 48 ? 58 : 76 }}>{bestLie.text}</h1>
        <p>Era a definição falsa de <b>{bestLie.word}</b> e enganou {bestLie.fooled} {bestLie.fooled === 1 ? 'pessoa' : 'pessoas'}</p>
        <TvCrowd people={authors} width={1100} height={230} max={180} />
      </div>
    )
  }

  const weights = places.map((g) => Math.ceil(Math.sqrt(g.length)) + 1)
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
              <TvCrowd people={places[i]} width={width} height={PODIUM.faces} max={i === 0 ? 150 : 120} className={() => (i === 0 ? 'is-crowned' : '')} />
              <div style={{ height: PODIUM.blocks[i] }}><b>{rankOf(places[i])}º</b><span>{scores[places[i][0].id]} {scores[places[i][0].id] === 1 ? 'ponto' : 'pontos'}</span></div>
            </li>
          )
        })}
      </ol>
      {crowned && <div className="tv-side tvf-side"><TvRanking label="Pontos" people={rows} value={(id) => scores[id]} lit={winnerIds} /></div>}
    </>
  )
}
