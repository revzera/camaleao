'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Crown } from 'lucide-react'
import { ActionBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { TableRing } from '@/components/table/table-ring'
import type { OncaRound, OncaState, Player } from '@/components/game/game-types'
import { soundAt, type GameSound } from '@/lib/hooks/use-game-sounds'
import { decidingVotes, isUnanimous, tieNote } from '@/lib/game/modes/amigo-da-onca-awards'
import { CLAW_HIT_MS, OncaBandage, OncaCostume, OncaSwipe } from './costume'
import { OncaCardFace, OncaCardTorn, OncaChip, OncaScoreboard, reducedMotion, useSteps } from './parts'

const SUSPENSE_MS = 2000
const PER_VOTE_MS = 550
/** Com muita gente os votos aceleram, pra não cansar. */
const ALL_VOTES_MS = 6000
const LAST_LOOK_MS = 900
/** A fantasia primeiro, a patada depois. */
const CLAW_MS = 1500

/** Suspense, os votos voando um de cada vez, e a carta na testa de quem levou. */
export function PhaseCardReveal({
  onca, round, players, isHost, loading, onNext, onSound, settled = false,
}: {
  onca: OncaState
  round: OncaRound
  players: Player[]
  isHost: boolean
  loading: boolean
  onNext: () => void
  onSound: (sound: GameSound) => void
  /** A TV já revelou: mostra o resultado direto. */
  settled?: boolean
}) {
  const votes = Object.entries(decidingVotes(round))
  const perVote = Math.min(PER_VOTE_MS, ALL_VOTES_MS / Math.max(1, votes.length))
  const [step, skip] = useSteps(votes.length
    ? [SUSPENSE_MS, ...votes.slice(1).map(() => perVote), LAST_LOOK_MS]
    : [SUSPENSE_MS])
  const done = settled || step > votes.length
  const byId = new Map(players.map((p) => [p.id, p]))
  const winners = Object.keys(round.shares)
  const split = winners.length > 1
  useEffect(() => {
    if (done) onSound(split ? 'rasgou' : 'leva')
    else if (step > 0) onSound('aberto')
    else if (!reducedMotion()) onSound('suspense')
  }, [step, done, split, onSound])
  const unanimous = isUnanimous(round)
  const [hit, setHit] = useState(false)
  const clawed = unanimous && (settled || hit)
  useEffect(() => {
    if (!done || !unanimous || settled) return
    const t = setTimeout(() => setHit(true), CLAW_MS)
    const quiet = reducedMotion() ? undefined : soundAt(onSound, 'patada', CLAW_MS + CLAW_HIT_MS)
    return () => { clearTimeout(t); quiet?.() }
  }, [done, unanimous, settled, onSound])
  const nameOf = (id: string) => byId.get(id)?.nick ?? 'Quem saiu'
  const note = tieNote(round, nameOf)
  const card = { theme: round.theme, number: onca.roundNumber }

  if (!done) {
    const opened = votes.slice(0, step)
    const count = (id: string) => opened.filter(([, target]) => target === id).length
    return (
      <div className="phase phase--fill">
        <h2 className="phase-title" role="status">E a carta vai pra...</h2>
        <TableRing
          people={players}
          lit={(p) => count(p.id) > 0}
          badge={(p) => count(p.id) > 0 && <span key={count(p.id)} className="onca-count">{count(p.id)}</span>}
          pieces={votes.map(([voter, target], i) => ({ id: voter, at: i < step ? target : voter, node: <OncaChip theme={round.theme} /> }))}
        >
          <div className={step === 0 ? 'onca-shaking' : undefined}><OncaCardFace {...card} className="toss-card" /></div>
        </TableRing>
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={skip}>Mostrar tudo</button>
        </ActionBar>
      </div>
    )
  }

  return (
    <div className="phase phase--center">
      <div className="onca-winner" aria-live="polite">
        {split
          ? <OncaCardTorn {...card} text={round.text} />
          : <div className="onca-clawed"><div className="onca-slap"><OncaCardFace {...card} text={round.text} /></div>{clawed && <OncaSwipe still={settled} />}</div>}
        <div className={`onca-winner-faces ${split ? 'is-split' : ''}`}>
          {winners.map((id) => {
            const p = byId.get(id)
            return p && (
              <span key={id} className="onca-dressed">
                <Avatar nick={p.nick} color={p.color} size={winners.length > 3 ? 64 : split ? 92 : 150} disc />
                <OncaCostume theme={round.theme} person={p} still={settled} />
                {clawed && <OncaBandage still={settled} />}
              </span>
            )
          })}
        </div>
        <h2 className="phase-title phase-title--big">{winners.map(nameOf).join(' e ')}</h2>
        <p className="phase-lead">
          {split ? 'Empate de novo: a carta rasgou, meia pra cada.' : note ? 'levou a carta na revota' : 'levou a carta'}
        </p>
        {note && <p className="phase-note">{note}</p>}
      </div>

      <OncaScoreboard onca={onca} players={players} votes={decidingVotes(round)} votesLabel={note && round.revote && Object.keys(round.revote).length > 0 ? 'Na revota' : undefined} winners={winners} />

      <ActionBar>
        {isHost ? (
          <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onNext} disabled={loading}>
            {onca.hasWinner ? <><Crown size={19} /> Ver o resultado</> : <>Próxima carta <ArrowRight size={19} /></>}
          </button>
        ) : (
          <p className="cml-bar-note">Esperando o host {onca.hasWinner ? 'abrir o resultado' : 'virar a próxima carta'}</p>
        )}
      </ActionBar>
    </div>
  )
}
