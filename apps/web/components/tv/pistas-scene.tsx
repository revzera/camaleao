'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ThumbsDown, ThumbsUp, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { Player } from '@/components/game/game-types'
import { useBoardImage } from '@/components/game/modes/pistas/board-image'
import { boardArt } from '@/components/game/modes/pistas/board-layout'
import { moversOf } from '@/components/game/modes/pistas/board-walk'
import { PistasBoardScene } from '@/components/game/modes/pistas/board-scene'
import { PistasCardScene, themeName } from '@/components/game/modes/pistas/card-scene'
import { PowerCard } from '@/components/game/modes/pistas/card-art'
import { useIce } from '@/components/game/modes/pistas/frost'
import { frozenNow } from '@/components/game/modes/pistas/ice'
import { doubledNow, doubledWalk, extraNow, houses } from '@/components/game/modes/pistas/marks'
import { POWER_NAMES } from '@/components/game/modes/pistas/power-names'
import { PowerScene, affectedId } from '@/components/game/modes/pistas/power-scene'
import { PowerTags } from '@/components/game/modes/pistas/power-tags'
import { CARD_MS, tableCard, useCast, type Cast } from '@/components/game/modes/pistas/use-cast'
import { useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { ANSWER_MS } from '@/components/game/tv-timing'
import type { PistasState } from '@/lib/game/modes/pistas'
import { CLUES_PER_CARD } from '@/lib/game/modes/pistas-rules'
import { useSecondsLeft } from '@/lib/hooks/use-seconds-left'
import type { TvSceneProps } from './scenes'
import { TvMedal, whoStyle } from './tv-person'
import { TvRanking } from './tv-ranking'


function inOrder(pistas: PistasState, players: Player[]) {
  return players.filter((p) => pistas.activePlayerIds.includes(p.id)).sort((a, b) => (pistas.scores[b.id] ?? 0) - (pistas.scores[a.id] ?? 0))
}

export function TvPistas({ game, resumed, onSound }: TvSceneProps) {
  const { pistas, players, phase } = game
  const goal = pistas?.goal
  // Baixa o tabuleiro enquanto a carta rola, pra ele já aparecer pronto.
  useBoardImage(goal ? boardArt(goal).image : null)
  if (!pistas) return null
  const shared = { pistas, players, resumed, onSound }
  if (phase === 'reveal') return <Finish {...shared} result={game.result} />
  if (phase === 'clueBoard' && pistas.outcome) return <Board key={pistas.outcome.cardNumber} {...shared} />
  return <Card {...shared} phase={phase} expiresAt={game.turnExpiresAt} />
}

/** Altura livre na lateral pra chutes e placar, com a vez de quem joga em cima. */
const SIDE_ROOM = 486
const MEDIATOR_ROOM = 66
const GUESS_ROOM = 58
/** Placar e chutes dividem a lateral: ninguém pode sumir do placar, então quem
 *  encolhe primeiro são os chutes mais antigos. */
export function sideFit(people: number, guesses: number, mediated: boolean): { many: boolean; guesses: number } {
  const room = SIDE_ROOM - (mediated ? MEDIATOR_ROOM : 0)
  const wanted = Math.min(4, guesses)
  if (people <= 8 && people * 57 + wanted * GUESS_ROOM <= room) return { many: false, guesses: wanted }
  return { many: true, guesses: Math.min(wanted, Math.max(0, Math.floor((room - Math.ceil(people / 2) * 38) / GUESS_ROOM))) }
}

type Common = Pick<TvSceneProps, 'resumed' | 'onSound'> & { pistas: PistasState; players: Player[] }

function Card({ pistas, players, phase, expiresAt, resumed, onSound }: Common & { phase: string; expiresAt: number | null }) {
  const nick = (id: string | null) => players.find((p) => p.id === id)?.nick ?? 'Alguém'
  const { contest } = pistas
  const opened = pistas.clues.length
  const heard = useRef(resumed ? opened : 0)
  useEffect(() => {
    if (opened > heard.current) onSound('carta')
    heard.current = opened
  }, [opened, onSound])
  const contesting = phase === 'clueContest' && !!contest
  useEffect(() => { if (contesting) onSound('votacao') }, [contesting, onSound])

  // Carta de poder usada agora: anuncia grande, mostra o que ela faz e some sozinha.
  const cast = useCast(pistas, CARD_MS)
  const extra = extraNow(pistas, phase)
  const doubled = doubledNow(pistas, phase)
  // A marca só gruda no nome quando a cena termina.
  const holdId = cast && affectedId(cast.used)
  const tags = (id: string) => id !== holdId && <PowerTags extra={extra.includes(id)} doubled={doubled.includes(id)} />
  const ice = useIce(frozenNow(pistas, phase))

  const waiting = Object.entries(pistas.guessesLeft).filter(([, n]) => n > 0).map(([id]) => id)
  const turn = phase === 'clueMarked' ? pistas.markedId
    : phase === 'cluePicking' ? pistas.pickerId
      : waiting.length === 1 ? waiting[0] : null
  const who = players.find((p) => p.id === turn)
  const people = inOrder(pistas, players)
  const fit = sideFit(people.length, pistas.guesses.length, !!pistas.mediatorId)
  const status = phase === 'clueMarked' ? `${nick(pistas.markedId)} acertou!`
    : phase === 'cluePicking' ? (opened >= CLUES_PER_CARD ? 'Acabaram as pistas' : `${nick(pistas.pickerId)} escolhe a pista`)
      : waiting.length === 1 ? `${nick(waiting[0])} chuta`
        : waiting.length ? 'Todo mundo pode chutar' : 'Conferindo o chute'

  return (
    <>
      <section className={`tv-clues ${opened <= 5 ? 'is-few' : opened <= 8 ? 'is-mid' : ''}`}>
        <PistasCardScene pistas={tableCard(pistas, cast)} />
        {!contesting && (
          <ol className="tv-numbers" aria-label="Números das pistas">
            {Array.from({ length: CLUES_PER_CARD }, (_, spot) => {
              const used = pistas.clues.some((c) => c.spot === spot)
              return <li key={spot} className={used ? 'is-used' : undefined} aria-label={`${spot + 1}${used ? ', aberta' : ''}`}>{spot + 1}</li>
            })}
          </ol>
        )}
      </section>
      <aside className="tv-side">
        {contesting ? <Contest pistas={pistas} players={players} expiresAt={expiresAt} /> : (
          <>
            <div className="tv-turn" aria-live="polite">
              {who && <TvMedal person={who} size={84} />}
              <strong>{status}</strong>
            </div>
            {pistas.mediatorId && <p className="tv-mediator">{nick(pistas.mediatorId)} está na mediação e sabe a resposta</p>}
            {fit.guesses > 0 && (
              <ul className="tv-guesses" aria-label="Chutes desta pista">
                {pistas.guesses.slice(-fit.guesses).map((g, i) => (
                  <li key={i}><b style={whoStyle(players.find((p) => p.id === g.playerId)?.color ?? '#141414')}>{nick(g.playerId)}</b> <span>{g.text ?? 'passou'}</span>{g.text !== null && pistas.judge === 'app' && <X size={24} strokeWidth={3.6} aria-label="não valeu" />}</li>
                ))}
              </ul>
            )}
            <TvRanking label="Posições" people={people} value={(id) => pistas.scores[id] ?? 0} lit={turn ? [turn] : []} mark={ice} tag={tags} many={fit.many} />
          </>
        )}
      </aside>
      {cast && <PowerShow key={cast.key} cast={cast} pistas={pistas} players={players} onSound={onSound} />}
    </>
  )
}

function PowerShow({ cast, pistas, players, onSound }: { cast: Cast; pistas: PistasState; players: Player[]; onSound: TvSceneProps['onSound'] }) {
  const { used, acting } = cast
  const user = players.find((p) => p.id === used.playerId)
  const target = players.find((p) => p.id === used.targetId)
  useEffect(() => { onSound('premio') }, [onSound])
  return (
    <div className="tv-power" role="status">
      {acting ? <PowerScene cast={cast} pistas={pistas} players={players} size={296} onSound={onSound} /> : (
        <>
          {user && <span className="tv-power-who"><TvMedal person={user} size={300} /></span>}
          <PowerCard power={used.power} />
          <span>{user?.nick ?? 'Alguém'} usou <b>{POWER_NAMES[used.power]}</b>{used.targetId ? ` em ${target?.nick ?? 'alguém'}` : ''}</span>
        </>
      )}
    </div>
  )
}

function Contest({ pistas, players, expiresAt }: { pistas: PistasState; players: Player[]; expiresAt: number | null }) {
  const contest = pistas.contest!
  const seconds = useSecondsLeft(expiresAt)
  const who = players.find((p) => p.id === contest.playerId)
  const votes = Object.values(contest.votes)
  return (
    <div className="tv-contest">
      {who && <TvMedal person={who} size={130} />}
      <p>{who?.nick ?? 'Alguém'} chutou</p>
      <h2>{contest.text}</h2>
      <p>{contest.hostDecides ? 'Empatou: o host decide' : `Valeu? Votem no celular${seconds !== null ? `: ${seconds}` : ''}`}</p>
      <div>
        <span><ThumbsUp size={40} aria-label="Valeu" /> {votes.filter(Boolean).length}</span>
        <span><ThumbsDown size={40} aria-label="Não valeu" /> {votes.filter((v) => !v).length}</span>
      </div>
    </div>
  )
}

const ANSWER = [ANSWER_MS]

function Board({ pistas, players, resumed, onSound }: Common) {
  const outcome = pistas.outcome!
  const nick = (id: string | null) => players.find((p) => p.id === id)?.nick ?? 'Alguém'
  const [now] = useSteps(ANSWER)
  const onBoard = resumed || now > 0
  const scored = !!outcome.winnerId
  useEffect(() => { if (!resumed) onSound(scored ? 'leva' : 'rasgou') }, [scored, resumed, onSound])
  const hop = useCallback(() => onSound('tique'), [onSound])
  const double = useCallback(() => onSound('raio'), [onSound])
  const people = inOrder(pistas, players)
  const ice = useIce(frozenNow(pistas, 'clueBoard'))
  // O placar só sobe quando o boneco chega. A lista do tabuleiro não muda de ordem.
  const [there, setThere] = useState<string[]>([])
  const reach = useCallback((id: string) => setThere((ids) => [...ids, id]), [])
  const walking = resumed ? [] : moversOf(pistas.goal, pistas.scores, outcome.before, people.map((p) => p.id)).filter((m) => !there.includes(m.id))
  const shown = { ...pistas.scores, ...Object.fromEntries(walking.map((m) => [m.id, outcome.before[m.id] ?? 0])) }
  const ranking = [...people].sort((a, b) => (shown[b.id] ?? 0) - (shown[a.id] ?? 0))
  const text = outcome.winnerId
    ? `${nick(outcome.winnerId)} acertou com ${outcome.opened} ${outcome.opened === 1 ? 'pista' : 'pistas'} e anda ${houses(outcome.points, outcome.doubled)}`
    : outcome.contestLostBy ? `O chute de ${nick(outcome.contestLostBy)} não valeu. Ninguém anda` : 'Ninguém acertou'
  const mediator = outcome.mediatorId ? `${nick(outcome.mediatorId)}, na mediação, anda ${houses(outcome.mediatorPoints)}` : null

  if (!onBoard) {
    const winner = players.find((p) => p.id === outcome.winnerId)
    return (
      <div className="tv-center tv-answer" aria-live="polite">
        <p>{themeName(outcome.theme)}. A resposta era</p>
        <h1>{outcome.answer}</h1>
        {winner && <TvMedal person={winner} size={190} />}
        <p><b>{text}</b></p>
      </div>
    )
  }
  return (
    <div className="tv-board">
      <PistasBoardScene pawns={pistas.pawns} goal={pistas.goal} scores={pistas.scores} before={resumed ? undefined : outcome.before} doubled={doubledWalk(outcome)} people={people} onHop={hop} onDouble={double} onReach={reach}
        note={<div className="tv-board-note"><h2>{outcome.answer}</h2><p>{text}{!text.endsWith('!') && '.'}</p>{mediator && <p>{mediator}.</p>}</div>} />
      <div className="tv-board-rank"><TvRanking label="Posições" people={ranking} value={(id) => shown[id] ?? 0} mark={ice} tag={(id) => <PowerTags extra={false} doubled={doubledNow(pistas, 'clueBoard').includes(id)} />} /></div>
    </div>
  )
}

function Finish({ pistas, players, result, resumed, onSound }: Common & { result: TvSceneProps['game']['result'] }) {
  const winnerIds = result?.winnerPlayerIds ?? []
  const people = inOrder(pistas, players)
  const winners = people.filter((p) => winnerIds.includes(p.id))
  const hasWinner = winners.length > 0
  useEffect(() => {
    if (resumed) return
    onSound(hasWinner ? 'coroa' : 'fim')
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 160, spread: 100, origin: { y: 0.45 }, colors: ['#FF9BD2', '#FFD02B', '#FFFFFF', '#141414'] })
  }, [hasWinner, resumed, onSound])
  return (
    <div className="tv-board">
      <PistasBoardScene pawns={pistas.pawns} goal={pistas.goal} scores={pistas.scores} people={people} />
      <div className="tv-board-note is-final" aria-live="polite">
        <div className="tv-winners">{winners.slice(0, 3).map((p) => <TvMedal key={p.id} person={p} size={winners.length > 1 ? 110 : 190} />)}</div>
        <h2>{hasWinner ? winners.map((p) => p.nick).join(' e ') : 'Ninguém ganhou'}</h2>
        {result?.reason && <p>{result.reason}.</p>}
      </div>
      <div className="tv-board-rank"><TvRanking label="Classificação" people={people} value={(id) => pistas.scores[id] ?? 0} lit={winnerIds} /></div>
    </div>
  )
}
