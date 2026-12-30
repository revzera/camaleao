'use client'

import '@/components/game/modes/quem-da-menos/quem-da-menos.css'
import './quem-da-menos-scene.css'
import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { Crown } from 'lucide-react'
import type { Player } from '@/components/game/game-types'
import { BidPlate } from '@/components/game/modes/quem-da-menos/bid-plate'
import { clues, endLines, howLine, partyLines, shoutLine } from '@/components/game/modes/quem-da-menos/lines'
import { useLeilaoSounds } from '@/components/game/modes/quem-da-menos/phase-leilao'
import { CluePips, teamStyle, WordSlots } from '@/components/game/modes/quem-da-menos/word-slots'
import { Avatar } from '@/components/ui/avatar'
import type { LeilaoState } from '@/lib/game/modes/quem-da-menos'
import { LEILAO_OPEN_SEC, LEILAO_TEAMS, type LeilaoResult, type Side } from '@/lib/game/modes/quem-da-menos-rules'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { TvMedal } from './tv-person'

// Os pivôs olham pra TV: a palavra da vez nunca chega aqui.
type Common = { leilao: LeilaoState; players: Player[] }
const nickOf = (players: Player[]) => (id: string) => players.find((p) => p.id === id)?.nick ?? 'Quem saiu'

export function TvLeilao({ game, resumed, onSound }: TvSceneProps) {
  if (!game.leilao) return null
  return <Scene game={game} leilao={game.leilao} resumed={resumed} onSound={onSound} />
}

function Scene({ game, leilao, resumed, onSound }: TvSceneProps & { leilao: LeilaoState }) {
  const { players, phase } = game
  useLeilaoSounds(phase, leilao, onSound, resumed)
  if (phase === 'reveal') return <Finish leilao={leilao} players={players} result={game.result} resumed={resumed} onSound={onSound} />
  const last = phase === 'roundReveal' ? leilao.history.at(-1) : undefined
  return (
    <>
      {([0, 1] as const).map((side) => <Team key={side} side={side} leilao={leilao} players={players} />)}
      <div className="tvl-mid">
        {phase === 'leilaoTeams' && <div className="tvl-say"><h1>Quem vai ser o pivô?</h1><p>O pivô não vê as palavras. É quem escuta as dicas e adivinha.</p><p>Troquem pelo celular.</p></div>}
        {phase === 'leilaoBid' && <Bids leilao={leilao} players={players} expiresAt={game.turnExpiresAt} />}
        {phase === 'leilaoClue' && leilao.playing && <Clues leilao={leilao} players={players} playing={leilao.playing} expiresAt={game.turnExpiresAt} />}
        {last && <div className="tvl-say"><div className="lei-word is-won" style={teamStyle(last.won)}><small>Palavra {leilao.wordNo}</small><strong className={last.word.length > 10 ? 'is-long' : undefined}>{last.word}</strong></div><h1>{shoutLine(last, nickOf(players))}</h1><p>{howLine(last)}</p></div>}
      </div>
      {phase !== 'leilaoTeams' && <div className="tvl-slots"><WordSlots words={null} history={leilao.history} now={last ? null : leilao.history.length} /></div>}
      {last && !resumed && <Shout key={`shout${leilao.wordNo}`} last={last} players={players} team={leilao.teams[last.won].playerIds} />}
    </>
  )
}

function Team({ side, leilao, players }: Common & { side: Side }) {
  const team = leilao.teams[side]
  const people = players.filter((p) => team.playerIds.includes(p.id))
  const pivot = people.find((p) => p.id === team.pivotId)
  const rest = people.filter((p) => p.id !== team.pivotId)
  const active = (leilao.playing?.side ?? leilao.turn) === side
  return (
    <section className={`tvl-team ${side ? 'is-right' : ''} ${active ? 'is-active' : ''}`} style={teamStyle(side)} aria-label={`Time ${LEILAO_TEAMS[side].name}`}>
      <header><h2>{LEILAO_TEAMS[side].name}</h2><b key={leilao.scores[side]}>{leilao.scores[side]}</b></header>
      {pivot && <div className="tvl-pivot"><TvMedal person={pivot} size={rest.length > 4 ? 120 : 160} /><small>Pivô</small><span className={pivot.nick.length > 12 ? 'is-long' : undefined}>{pivot.nick}</span></div>}
      <ul>{rest.map((p) => <li key={p.id}><TvMedal person={p} size={rest.length > 4 ? 32 : 44} /><span>{p.nick}</span></li>)}</ul>
    </section>
  )
}

function Clock({ seconds, max }: { seconds: number | null; max: number }) {
  if (seconds === null) return null
  return <b className={`tvl-clock ${seconds <= 5 ? 'is-urgent' : ''}`}>{Math.min(seconds, max)}</b>
}

function Bids({ leilao, players, expiresAt }: Common & { expiresAt: number | null }) {
  const seconds = useSecondsLeft(expiresAt)
  const side = leilao.turn ?? 0
  return (
    <div className="tvl-say">
      <p>Palavra {leilao.wordNo} de 7</p>
      <h1>{leilao.top ? `Alguém faz com menos de ${leilao.top}?` : 'Quem dá menos?'}</h1>
      <BidPlate bids={leilao.bids} players={players} face={170} />
      <p className="tvl-turn" style={teamStyle(side)}>Vez do time {LEILAO_TEAMS[side].name}<Clock seconds={seconds} max={LEILAO_OPEN_SEC} /></p>
    </div>
  )
}

function Clues({ leilao, players, playing, expiresAt }: Common & { playing: NonNullable<LeilaoState['playing']>; expiresAt: number | null }) {
  const seconds = useSecondsLeft(expiresAt)
  const name = nickOf(players)(playing.pivotId)
  if (playing.clue === 1 && seconds !== null && seconds > leilao.clueSec) {
    return (
      <div className="lei-intro" style={teamStyle(playing.side)}>
        {leilao.bids.at(-1)?.n === null && <b className="lei-stamp">Duvido!</b>}
        <strong>{playing.of}</strong><span>{playing.of === 1 ? 'dica' : 'dicas'}</span><p>{name}, prepare o ouvido</p>
      </div>
    )
  }
  return (
    <div className="tvl-say">
      <h1>{name}, escute e chute!</h1>
      <CluePips clue={playing.clue} of={playing.of} />
      <Clock seconds={seconds} max={leilao.clueSec} />
      <p>Uma palavra por dica. O time marca no celular se acertou.</p>
    </div>
  )
}

function Shout({ last, players, team }: { last: LeilaoResult; players: Player[]; team: string[] }) {
  const stars = players.filter((p) => last.hitAt !== null ? p.id === last.pivotId : team.includes(p.id))
  const [title, note] = partyLines(last, nickOf(players))
  return (
    <div className="lei-shout tvl-shout" role="status" style={teamStyle(last.won)}>
      <div className="lei-stars">{stars.map((p) => <span key={p.id}><Avatar nick={p.nick} color={p.color} size={stars.length > 4 ? 116 : stars.length > 1 ? 180 : 330} shadow={false} disc /></span>)}</div>
      <div><strong>{title}</strong><p>{note}</p></div>
    </div>
  )
}

function Finish({ leilao, players, result, resumed, onSound }: Common & { result: TvSceneProps['game']['result'] } & Pick<TvSceneProps, 'resumed' | 'onSound'>) {
  const winners = players.filter((p) => result?.winnerPlayerIds?.includes(p.id))
  const hasWinner = winners.length > 0
  const side: Side = leilao.scores[1] > leilao.scores[0] ? 1 : 0
  const { name, color } = LEILAO_TEAMS[side]
  useEffect(() => {
    if (resumed) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#FFC145', color, '#FFFFFF', '#141414'] })
  }, [hasWinner, color, resumed, onSound])
  const nick = nickOf(players)
  return (
    <>
      <div className="tvl-end">
        <h1>{hasWinner ? `Time ${name} ganhou!` : 'Ninguém ganhou'}</h1>
        <p className="tvl-score"><b style={teamStyle(0)}>{leilao.scores[0]}</b><b style={teamStyle(1)}>{leilao.scores[1]}</b></p>
        <ul className={winners.length > 4 ? 'is-many' : undefined}>{winners.map((p) => <li key={p.id}><Crown className="winner-crown" size={winners.length > 4 ? 40 : 60} fill="var(--card)" color="#141414" strokeWidth={1.8} aria-hidden /><TvMedal person={p} size={winners.length > 4 ? 88 : 136} /><span>{p.nick}</span></li>)}</ul>
        {endLines(leilao, nick).map((line) => <p key={line}>{line}</p>)}
      </div>
      <ol className="tvl-history" aria-label="As palavras">
        {leilao.history.map((h, i) => <li key={i} style={teamStyle(h.won)}><strong>{h.word}</strong><span>{h.hitAt !== null ? `${nick(h.pivotId)}, com ${clues(h.hitAt)}` : `${nick(h.pivotId)} errou`}</span></li>)}
      </ol>
    </>
  )
}
