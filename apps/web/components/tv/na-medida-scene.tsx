'use client'

import './na-medida-scene.css'
import { useEffect, type ReactNode } from 'react'
import { Check, Crown } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { Player } from '@/components/game/game-types'
import { Dial, Opposites } from '@/components/game/modes/na-medida/dial'
import { ONE_ROW } from '@/components/game/modes/na-medida/dial-geometry'
import { RevealDial } from '@/components/game/modes/na-medida/reveal-dial'
import { useMedidaReveal } from '@/components/game/modes/na-medida/round-reveal'
import { highlightLines, standings, verdictOf } from '@/components/game/modes/na-medida/standings'
import type { MedidaRound, MedidaState } from '@/lib/game/modes/na-medida'
import type { TvSceneProps } from './scenes'
import { TvCrowd, TvMedal } from './tv-person'
import { TvRanking } from './tv-ranking'

type Common = Pick<TvSceneProps, 'resumed' | 'onSound'> & { medida: MedidaState; players: Player[] }

export function TvMedida({ game, resumed, onSound }: TvSceneProps) {
  const { medida, players, phase } = game
  if (!medida) return null
  const shared = { medida, players, resumed, onSound }
  if (phase === 'reveal') return <Finish {...shared} result={game.result} />
  if (phase === 'roundReveal' && medida.lastRound) return <Reveal key={medida.round} {...shared} round={medida.lastRound} />
  if (phase === 'medidaGuess' && medida.ruler) return <Guessing key={medida.round} {...shared} ruler={medida.ruler} />
  return <Thinking key={medida.round} {...shared} />
}

const nickOf = (players: Player[]) => (id: string) => players.find((p) => p.id === id)?.nick ?? 'Quem saiu'

/** O Medidor e o que ele disse, no alto da tela. */
function Head({ medidor, title, children }: { medidor?: Player; title: string; children: ReactNode }) {
  return (
    <header className="tvm-head">
      {medidor && <TvMedal person={medidor} size={96} />}
      <div><p>{title}</p>{children}</div>
    </header>
  )
}
function Clue({ text }: { text: string }) {
  return <h1 className={text.length <= 22 ? 'is-big' : text.length > 36 ? 'is-long' : undefined}>{text}</h1>
}

const roundText = (medida: MedidaState) => `Rodada ${medida.round} de ${medida.totalRounds}`

function Thinking({ medida, players, resumed, onSound }: Common) {
  useEffect(() => { if (!resumed) onSound('carta') }, [resumed, onSound])
  const medidor = players.find((p) => p.id === medida.medidorId)
  const people = standings(medida, players).map((r) => r.player)
  return (
    <>
      <Head medidor={medidor} title={roundText(medida)}><h1>{medidor?.nick ?? 'O Medidor'} pensa num exemplo</h1></Head>
      <div className="tvm-dial is-idle">
        <Dial target={null} lid="closed">
          <path className="tvm-needle" d="M191 200L197.5 18h5L209 200Z" />
        </Dial>
      </div>
      <p className="tvm-foot">
        {medida.skipped ? (medida.skipped === 'saiu' ? 'O Medidor saiu. Aquela rodada não valeu' : 'A vez passou. Aquela rodada não valeu')
          : 'O ponto secreto está debaixo da tampa'}
      </p>
      <aside className="tvm-side"><TvRanking label="Placar" people={people} value={(id) => medida.scores[id] ?? 0} lit={[medida.medidorId]} many={people.length > 8} /></aside>
    </>
  )
}

function Guessing({ medida, players, ruler, resumed, onSound }: Common & { ruler: NonNullable<MedidaState['ruler']> }) {
  useEffect(() => { if (!resumed) onSound('votacao') }, [resumed, onSound])
  const people = players.filter((p) => p.id !== medida.medidorId && medida.activePlayerIds.includes(p.id))
  const confirmed = medida.confirmedIds
  return (
    <>
      <Head medidor={players.find((p) => p.id === medida.medidorId)} title={`${nickOf(players)(medida.medidorId)} disse`}><Clue text={ruler.clue} /></Head>
      <div className="tvm-dial"><Dial target={null} lid="closed"><text x="200" y="118" className="tvm-ask">?</text></Dial></div>
      <div className="tvm-sides"><Opposites left={ruler.left} right={ruler.right} /></div>
      <aside className="tvm-side">
        <h2>Parem o ponteiro no celular</h2>
        <TvCrowd
          people={people} width={352} height={300} max={120}
          className={(p) => (confirmed.includes(p.id) ? 'tvm-done' : 'tvm-waiting')}
          badge={(p) => confirmed.includes(p.id) && <span className="tv-crown" title="Confirmou"><Check strokeWidth={4} /></span>}
        />
        <p className="tv-status">{confirmed.length} de {people.length} confirmaram</p>
      </aside>
    </>
  )
}

function Reveal({ medida, players, round, resumed, onSound }: Common & { round: MedidaRound }) {
  const { shown, suspense, opened, scored } = useMedidaReveal(round, resumed, onSound)
  const people = players.filter((p) => p.id in round.guesses)
  const nick = nickOf(players)
  const gain = (id: string) => (id === round.medidorId ? round.medidorPoints ?? 0 : round.points[id] ?? 0)
  // O placar já vem somado: antes da tampa abrir, mostra o de antes.
  const score = (id: string) => (medida.scores[id] ?? 0) - (scored ? 0 : gain(id))
  const rows = players.filter((p) => medida.activePlayerIds.includes(p.id)).sort((a, b) => score(b.id) - score(a.id))
  const size = people.length > ONE_ROW ? 27 : 38
  return (
    <>
      <Head medidor={players.find((p) => p.id === round.medidorId)} title={`${nick(round.medidorId)} disse`}><Clue text={round.clue} /></Head>
      <div className="tvm-dial">
        <RevealDial
          round={round} people={people} shown={shown} scored={scored} faceSize={size}
          lid={opened ? 'open' : suspense ? 'shaking' : 'closed'}
          face={(p) => <TvMedal person={p} size={Math.round(size * 1.6)} />}
        />
      </div>
      <div className="tvm-sides"><Opposites left={round.left} right={round.right} /></div>
      <p className="tvm-foot" aria-live="polite">{scored ? <b>{verdictOf(round, nick)}</b> : opened ? 'Olha o ponto!' : suspense ? 'Cadê o ponto?' : ''}</p>
      <aside className="tvm-side">
        <TvRanking
          label="Placar" people={rows} many={rows.length > 8}
          lit={scored ? rows.filter((p) => gain(p.id) > 0).map((p) => p.id) : []}
          value={(id) => <>{scored && gain(id) > 0 && <small className="tvm-gain">+{gain(id)}</small>}{score(id)}</>}
        />
      </aside>
    </>
  )
}

const crown = () => <Crown className="tvm-crown" fill="var(--card)" color="#141414" strokeWidth={1.8} aria-hidden />

/** Lugar de cada degrau no pódio: o segundo à esquerda, o terceiro à direita. */
const STEPS = [{ place: 2, height: 150 }, { place: 1, height: 220 }, { place: 3, height: 104 }]

function Finish({ medida, players, result, resumed, onSound }: Common & { result: TvSceneProps['game']['result'] }) {
  const rows = standings(medida, players)
  const winnerIds = result?.winnerPlayerIds ?? []
  const hasWinner = winnerIds.length > 0
  useEffect(() => {
    if (resumed) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#45E3D3', '#A81C78', '#FFFFFF', '#141414'] })
  }, [hasWinner, resumed, onSound])
  const nick = nickOf(players)
  const winners = rows.filter((r) => winnerIds.includes(r.player.id)).map((r) => r.player)
  const title = !hasWinner ? 'Ninguém fez ponto' : winners.length > 3 ? `${winners.length} pessoas na medida` : `${winners.map((p) => p.nick).join(' e ')} na medida`
  // Muita gente empatada no topo não cabe em cima de um degrau.
  const crowded = winners.length > 3
  return (
    <>
      <div className="tvm-end">
        <h1 className={title.length > 24 ? 'is-long' : undefined}>{title}</h1>
        {crowded ? <TvCrowd people={winners} width={790} height={390} max={150} badge={crown} /> : hasWinner && (
          <div className="tvm-podium">
            {STEPS.map(({ place, height }) => {
              const here = rows.filter((r) => r.place === place && r.score > 0)
              if (here.length === 0) return null
              return (
                <div key={place} className={`tvm-step is-${place}`}>
                  <TvCrowd people={here.map((r) => r.player)} width={250} height={place === 1 ? 190 : 150} max={place === 1 ? 130 : 100} badge={place === 1 ? crown : undefined} />
                  <p style={{ height }}><b>{place}º</b>{here[0].score} {here[0].score === 1 ? 'ponto' : 'pontos'}</p>
                </div>
              )
            })}
          </div>
        )}
        <div className="tvm-notes">{highlightLines(medida, nick).map(({ title: t, text }) => <p key={t}><small>{t}</small>{text}</p>)}</div>
      </div>
      <aside className="tvm-side is-tall"><TvRanking label="Classificação" people={rows.map((r) => r.player)} value={(id) => medida.scores[id] ?? 0} lit={winnerIds} many={rows.length > 9} /></aside>
    </>
  )
}
