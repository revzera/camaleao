'use client'

import './ranking-maluco-scene.css'
import { useEffect, useRef, type CSSProperties } from 'react'
import { Check } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { Player } from '@/components/game/game-types'
import { standings } from '@/components/game/modes/na-medida/standings'
import { endLines, ownerLine, skippedLine, verdictOf } from '@/components/game/modes/ranking-maluco/lines'
import { hittersOf, useRankReveal } from '@/components/game/modes/ranking-maluco/round-reveal'
import type { RankRound, RankState } from '@/lib/game/modes/ranking-maluco'
import { askAbout } from '@/lib/game/modes/ranking-maluco-rules'
import { Board, packed } from './na-medida-scene'
import { Podium, type PodiumPlace } from './podium'
import type { TvSceneProps } from './scenes'
import { TvCrowd, TvMedal } from './tv-person'

type Common = Pick<TvSceneProps, 'resumed' | 'onSound'> & { rank: RankState; players: Player[] }

export function TvRank({ game, resumed, onSound }: TvSceneProps) {
  const { rank, players, phase } = game
  if (!rank) return null
  const shared = { rank, players, resumed, onSound }
  if (phase === 'reveal') return <Finish {...shared} result={game.result} />
  if (phase === 'roundReveal' && rank.lastRound) return <Reveal key={rank.round} {...shared} round={rank.lastRound} />
  if (!rank.question) return null
  return <Sending key={`${rank.round}:${phase}`} {...shared} question={rank.question} writing={phase === 'rankWrite'} />
}

const nickOf = (players: Player[]) => (id: string) => players.find((p) => p.id === id)?.nick ?? 'Quem saiu'

function Head({ rank, players, question }: { rank: RankState; players: Player[]; question: string }) {
  const owner = players.find((p) => p.id === rank.ownerId)
  const text = askAbout(question, owner?.nick ?? 'quem saiu')
  return (
    <header className="tvr-head">
      {owner && <TvMedal person={owner} size={112} />}
      <div><p>Rodada {rank.round} de {rank.totalRounds}</p><h1 className={text.length > 36 ? 'is-long' : undefined}>{text}</h1></div>
    </header>
  )
}

/** A galera escrevendo ou pondo em ordem. */
function Sending({ rank, players, question, writing, resumed, onSound }: Common & { question: NonNullable<RankState['question']>; writing: boolean }) {
  useEffect(() => { if (!resumed) onSound(writing ? 'carta' : 'votacao') }, [resumed, onSound, writing])
  const people = players.filter((p) => rank.activePlayerIds.includes(p.id) && (!writing || p.id !== rank.ownerId))
  const { sentIds } = rank
  const before = useRef(sentIds.length)
  useEffect(() => {
    if (sentIds.length > before.current) onSound('voto')
    before.current = sentIds.length
  }, [sentIds.length, onSound])
  const owner = nickOf(players)(rank.ownerId)
  const notice = skippedLine(rank.skipped)
  return (
    <>
      <Head rank={rank} players={players} question={question.text} />
      <div className={`tvr-main ${packed(rank)}`}>
        {writing ? (
          <div className="tvr-writing">
            <h2>Escrevam no celular</h2><p>As respostas de vocês viram as coisas que {owner} vai pôr em ordem.</p>
            {/* Cartas viradas e sem cor: ninguém descobre quem escreveu o quê. */}
            <div className="tvr-pile" aria-hidden>{sentIds.map((id) => <i key={id} />)}</div>
          </div>
        ) : (
          <>
            <ul className="tvr-items">{rank.items.map((text, i) => <li key={i} style={{ animationDelay: `${i * 0.12}s` }}>{text}</li>)}</ul>
            <p className="tvr-edges"><span><b>1º</b> {question.top}</span><span><b>5º</b> {question.bottom}</span></p>
          </>
        )}
      </div>
      <p className={`tvr-foot ${packed(rank)}`}>{notice ?? (writing ? `${owner}, segura essa` : rank.ownerSent ? `${owner} já mandou a ordem` : `${owner} está pensando na ordem`)}</p>
      <aside className={`tvm-side ${packed(rank)}`}>
        <h2>{sentIds.length} de {people.length} mandaram</h2>
        {people.length > 8 ? (
          <Board
            two={!!packed(rank)} label="Quem já mandou" height={430} people={people} lit={sentIds}
            value={(id) => sentIds.includes(id) && <Check size={20} strokeWidth={4.5} aria-label="Mandou" />}
          />
        ) : <TvCrowd
          people={people} width={352} height={410} max={120}
          className={(p) => (sentIds.includes(p.id) ? 'tvm-done' : 'tvm-waiting')}
          badge={(p) => sentIds.includes(p.id) && <span className="tv-crown" title="Mandou"><Check strokeWidth={4} /></span>}
        />}
      </aside>
    </>
  )
}

function Reveal({ rank, players, round, resumed, onSound }: Common & { round: RankRound }) {
  const { isOpen, latest, suspense, scored } = useRankReveal(round, resumed, onSound)
  const nick = nickOf(players)
  const gain = (id: string) => (id === round.ownerId ? round.ownerPoints ?? 0 : round.points[id] ?? 0)
  const score = (id: string) => rank.scores[id] ?? 0
  const owner = players.find((p) => p.id === round.ownerId)
  const rows = players.filter((p) => rank.activePlayerIds.includes(p.id)).sort((a, b) => score(b.id) - score(a.id))
  const average = ownerLine(round, nick)
  return (
    <>
      <Head rank={rank} players={players} question={round.question} />
      <ol className={`tvr-main tvr-order ${packed(rank)}`} aria-label="A ordem certa">
        {round.right.map((item, place) => {
          const { text, authorId } = round.items[item]
          const open = isOpen(place)
          const hitters = open ? hittersOf(round, place, players) : []
          const author = players.find((p) => p.id === authorId)
          const size = hitters.length > 6 ? 40 : 56
          return (
            <li key={place} className={`${open ? 'is-open' : ''} ${latest === place && !resumed ? 'is-new' : ''} ${!open && suspense ? 'is-tense' : ''}`}>
              <b>{place + 1}º</b>
              <span className={text.length > 24 ? 'is-long' : undefined}>{open ? text : suspense ? 'E em primeiro...' : ''}{open && author && <small>De {author.nick}</small>}</span>
              {hitters.length > 0 && (
                <span className="tvr-hitters" role="img" aria-label={`Acertaram: ${hitters.map((p) => p.nick).join(', ')}`} style={{ '--lap': `${-size * 0.28}px` } as CSSProperties}>
                  {hitters.map((p) => <TvMedal key={p.id} person={p} size={size} />)}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <div className={`tvr-foot ${packed(rank)}`} aria-live="polite">
        {scored && <><b>{verdictOf(round, nick)}</b>{average && <p>{average}</p>}</>}
      </div>
      <aside className={`tvm-side ${packed(rank)}`}>
        {/* Até o 1º abrir, a estrela é a pessoa da rodada; os pontos entram depois. */}
        {scored
          ? <Board two={!!packed(rank)} label="Placar" height={476} people={rows} value={score} gain={gain} lit={rows.filter((p) => gain(p.id) > 0).map((p) => p.id)} />
          : <div className={`tvr-star ${suspense ? 'is-tense' : ''}`}>{owner && <TvMedal person={owner} size={270} />}<p>Será que conhecem {owner?.nick ?? 'essa pessoa'} mesmo?</p></div>}
      </aside>
    </>
  )
}

function Finish({ rank, players, result, resumed, onSound }: Common & { result: TvSceneProps['game']['result'] }) {
  const rows = standings(rank, players)
  const winnerIds = result?.winnerPlayerIds ?? []
  const hasWinner = winnerIds.length > 0
  useEffect(() => {
    if (resumed) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#FFD84D', '#5A3FA8', '#FFFFFF', '#141414'] })
  }, [hasWinner, resumed, onSound])
  const nick = nickOf(players)
  const winners = rows.filter((r) => winnerIds.includes(r.player.id)).map((r) => r.player.nick)
  const title = !hasWinner ? 'Ninguém fez ponto'
    : winners.length > 3 ? `${winners.length} pessoas entendem da galera`
      : `${winners.join(' e ')} ${winners.length > 1 ? 'entendem' : 'entende'} da galera`
  const places: PodiumPlace[] = [1, 2, 3].flatMap((place) => {
    const here = rows.filter((r) => r.place === place && r.score > 0)
    return here.length ? [{ id: String(place), rank: place, people: here.map((r) => r.player), note: `${here[0].score} ${here[0].score === 1 ? 'ponto' : 'pontos'}` }] : []
  })
  return (
    <>
      <div className="tvr-end">
        <h1 className={title.length > 24 ? 'is-long' : undefined}>{title}</h1>
        {places.length > 0 && <Podium places={places} open={3} width={790} height={420} still={resumed} />}
        {endLines(rank, nick).map((line) => <p key={line}>{line}</p>)}
      </div>
      <aside className="tvm-side is-tall"><Board label="Classificação" height={590} people={rows.map((r) => r.player)} value={(id) => rank.scores[id] ?? 0} lit={winnerIds} /></aside>
    </>
  )
}
