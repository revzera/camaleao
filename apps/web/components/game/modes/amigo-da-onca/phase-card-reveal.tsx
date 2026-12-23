'use client'

import { useEffect } from 'react'
import { ArrowRight, Crown } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import type { OncaRound, OncaState, Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { OncaCardFace, OncaCardTorn, OncaScoreboard, reducedMotion, useSteps } from './parts'

const SUSPENSE_MS = 2000
const CARD_FLIES_MS = 1600
const PER_VOTE_MS = 550

/** Suspense, depois quem levou a carta, depois os votos, um de cada vez. */
export function PhaseCardReveal({
  onca, round, players, isHost, loading, onNext, onSound,
}: {
  onca: OncaState
  round: OncaRound
  players: Player[]
  isHost: boolean
  loading: boolean
  onNext: () => void
  onSound: (sound: GameSound) => void
}) {
  const votes = Object.entries(round.votes)
  const [step, skip] = useSteps([SUSPENSE_MS, CARD_FLIES_MS, ...votes.map(() => PER_VOTE_MS)])
  const done = step >= votes.length + 2
  const byId = new Map(players.map((p) => [p.id, p]))
  const winners = Object.keys(round.shares)
  const split = winners.length > 1
  const opened = step > 0
  useEffect(() => {
    if (opened) onSound(split ? 'rasgou' : 'leva')
    else if (!reducedMotion()) onSound('suspense')
  }, [opened, split, onSound])
  useEffect(() => { if (step >= 2) onSound('aberto') }, [step, onSound])
  const nameOf = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'

  if (step === 0) {
    return (
      <>
        <div className="onca-suspense">
          <OncaCardFace text={round.text} theme={round.theme} number={onca.roundNumber} size="lg" />
          <p className="onca-title" role="status">E a carta vai pra...</p>
        </div>
        <ActionBar><p className="cml-bar-note">Abrindo os votos</p></ActionBar>
      </>
    )
  }

  return (
    <>
      <div className="onca-winner" aria-live="polite">
        <div className="onca-winner-faces">
          {winners.map((id, i) => {
            const p = byId.get(id)
            return p && (
              <span key={id} className="onca-prize">
                <Avatar nick={p.nick} color={p.color} size={winners.length > 3 ? 64 : split ? 88 : 120} tilt={-3} />
                <span className={`onca-fly ${split ? `onca-half--${i % 2 ? 'r' : 'l'}` : ''}`} aria-hidden>
                  <OncaCardFace text={round.text} theme={round.theme} number={onca.roundNumber} size="sm" />
                </span>
              </span>
            )
          })}
        </div>
        <p className="onca-title">{winners.map(nameOf).join(' e ')}</p>
        <p className="onca-note">{split ? 'Empate de novo: a carta rasgou, meia pra cada.' : 'levou a carta'}</p>
      </div>

      {split
        ? <OncaCardTorn text={round.text} theme={round.theme} number={onca.roundNumber} />
        : <OncaCardFace text={round.text} theme={round.theme} number={onca.roundNumber} />}

      <section>
        <h3 className="cml-label" style={{ marginBottom: 8 }}>Quem votou em quem</h3>
        <ul className="onca-votes">
          {votes.slice(0, Math.max(0, step - 1)).map(([voter, target]) => (
            <li key={voter}>
              <span>{nameOf(voter)}</span>
              <ArrowRight size={16} aria-label="votou em" />
              <strong>{voter === target ? 'no próprio nome' : nameOf(target)}</strong>
            </li>
          ))}
        </ul>
      </section>

      {done && <OncaScoreboard onca={onca} players={players} />}

      <ActionBar>
        {!done ? (
          <button type="button" className="cml-btn cml-btn--outline cml-btn--big" onClick={skip}>Mostrar tudo</button>
        ) : isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onNext} disabled={loading}>
            {onca.hasWinner ? <><Crown size={19} /> Ver o resultado</> : <>Próxima carta <ArrowRight size={19} /></>}
          </button>
        ) : (
          <p className="cml-bar-note">Esperando o host {onca.hasWinner ? 'abrir o resultado' : 'virar a próxima carta'}</p>
        )}
      </ActionBar>
    </>
  )
}
