'use client'

import { useEffect } from 'react'
import { Check, X } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { reducedMotion, useSteps } from '@/components/game/modes/amigo-da-onca/parts'
import { standings } from '@/components/game/modes/na-medida/standings'
import { RANK_STEPS, rankStage } from '@/components/tv/ranking-maluco-timing'
import type { Player } from '@/components/game/game-types'
import type { RankRound, RankState } from '@/lib/game/modes/ranking-maluco'
import { FULL_POINTS, RANK_SIZE } from '@/lib/game/modes/ranking-maluco-rules'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { Ask } from './ask'
import { knownLine, ownerLine, verdictOf } from './lines'
import type { SendRank } from './phase-rank'

/** Quem acertou esta posição. */
export const hittersOf = <P extends { id: string }>(round: RankRound, place: number, players: P[]) =>
  players.filter((p) => round.guesses[p.id]?.[place] === round.right[place])

/** Passos e sons da revelação: os mesmos no celular e na TV. */
export function useRankReveal(round: RankRound, settled: boolean, onSound: (sound: GameSound) => void) {
  const [now] = useSteps(RANK_STEPS)
  const step = settled ? RANK_STEPS.length : now
  const stage = rankStage(step)
  // Texto e número, pra um aviso novo da sala no meio da revelação não repetir o som.
  const hits = round.right.map((item, place) => (Object.values(round.guesses).some((guess) => guess[place] === item) ? '1' : '0')).join('')
  const best = Math.max(0, ...Object.values(round.points))
  useEffect(() => {
    if (settled || step === 0) return
    if (step > RANK_SIZE) { onSound(best === FULL_POINTS ? 'premio' : best > 0 ? 'leva' : 'rasgou'); return }
    onSound(hits[RANK_SIZE - step] === '1' ? 'aberto' : 'queda')
    if (step !== RANK_SIZE - 1 || reducedMotion()) return
    const t = setTimeout(() => onSound('suspense'), 700)
    return () => clearTimeout(t)
  }, [step, settled, hits, best, onSound])
  return stage
}

const TITLES = ['Não conhece nada', 'Acertou uma', 'Acertou duas', 'Acertou três', 'Acertou quatro']

export function RankRoundReveal({ rank, round, players, meId, isHost, loading, send, settled, onSound }: {
  rank: RankState
  round: RankRound
  players: Player[]
  meId: string
  isHost: boolean
  loading: boolean
  send: SendRank
  /** A TV já revelou: mostra direto como ficou. */
  settled: boolean
  onSound: (sound: GameSound) => void
}) {
  const { isOpen, latest, suspense, scored } = useRankReveal(round, settled, onSound)
  const nick = (id: string) => (id === meId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Quem saiu')
  const guess = round.guesses[meId] as number[] | undefined
  const isOwner = round.ownerId === meId
  const mine = isOwner ? round.ownerPoints : (round.points[meId] as number | undefined)
  const verdict = verdictOf(round, nick)
  const title = isOwner ? knownLine(round) ?? verdict : mine === undefined ? verdict : mine === FULL_POINTS ? 'Cravou as cinco!' : TITLES[mine!]
  const gain = (id: string) => (id === round.ownerId ? round.ownerPoints ?? 0 : round.points[id] ?? 0)
  const isLast = rank.round >= rank.totalRounds

  return (
    <div className="phase phase--fill rank-phase">
      <Ask rank={rank} players={players} meId={meId} question={round.question} />
      <div className={`rank-verdict ${scored ? 'is-in' : ''}`} role="status">
        <h2>{scored ? title : isOwner ? 'Será que te conhecem?' : 'Do 5º ao 1º...'}</h2>
        {scored && !!mine && <b>+{mine}</b>}
      </div>
      <ol className="rank-list rank-reveal" aria-label="A ordem certa">
        {round.right.map((item, place) => {
          const { text, authorId } = round.items[item]
          if (!isOpen(place)) {
            return <li key={place} className={`rank-row is-closed ${suspense && place === 0 ? 'is-tense' : ''}`}><b>{place + 1}º</b><span className="rank-text">{suspense && place === 0 ? 'E em primeiro...' : '?'}</span></li>
          }
          const hitters = hittersOf(round, place, players)
          const author = players.find((p) => p.id === authorId)
          const missed = guess && guess[place] !== item
          return (
            <li key={place} className={`rank-row is-open ${latest === place && !settled ? 'is-new' : ''} ${guess && !missed ? 'is-hit' : ''}`}>
              <b>{place + 1}º</b>
              {guess && <i className="rank-mark">{missed ? <X size={19} strokeWidth={4} aria-label="Você errou" /> : <Check size={19} strokeWidth={4} aria-label="Você acertou" />}</i>}
              <span className="rank-text">
                {text}
                {(author || missed) && <small>{author && `De ${author.id === meId ? 'você' : author.nick}. `}{missed && `Você pôs: ${round.items[guess[place]].text}`}</small>}
              </span>
              {hitters.length > 0 && (
                <span className="rank-hitters" role="img" aria-label={`Acertaram: ${hitters.map((p) => nick(p.id)).join(', ')}`}>
                  {hitters.slice(0, 4).map((p) => <Avatar key={p.id} nick={p.nick} color={p.color} size={32} shadow={false} disc />)}
                  {hitters.length > 4 && <em>+{hitters.length - 4}</em>}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {scored && (
        <>
          {ownerLine(round, nick) && <p className="rank-average">{ownerLine(round, nick)}</p>}
          {title !== verdict && !verdict.startsWith('Você cravou') && <p className="rank-average">{verdict}</p>}
          <h3 className="cml-label">Placar</h3>
          <ol className="tally rank-tally">
            {standings(rank, players).map(({ player: p, place, score }) => (
              <li key={p.id} className={p.id === meId ? 'is-culprit' : undefined}>
                <span className="tally-place">{place}</span>
                <Avatar nick={p.nick} color={p.color} size={36} shadow={false} disc />
                <span className="tally-name"><strong>{nick(p.id)}</strong></span>
                {gain(p.id) > 0 && <em className="rank-gain">+{gain(p.id)}</em>}
                <span className="tally-score">{score}</span>
              </li>
            ))}
          </ol>
          <ActionBar>
            {isHost
              ? <button type="button" className="cml-btn cml-btn--gold cml-btn--big" disabled={loading} onClick={() => send({ move: 'next' })}>{isLast ? 'Ver quem ganhou' : 'Próxima rodada'}</button>
              : <p className="cml-bar-note">{isLast ? 'Foi a última rodada!' : 'Esperando o host abrir a próxima'}</p>}
          </ActionBar>
        </>
      )}
    </div>
  )
}
