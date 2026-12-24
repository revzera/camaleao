'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ActionBar, ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { WinnerHero } from '@/components/table/winner-hero'
import type { GameState, OncaAward, OncaState, Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { OncaDeck, OncaFan, OncaScoreboard, formatCards, useSteps } from './parts'

const FIRST_AWARD_MS = 700
const PER_AWARD_MS = 2200

export const AWARDS: Record<OncaAward['id'], { name: string; why: (a: OncaAward, target?: string) => string }> = {
  narcisista:  { name: 'Narcisista', why: (a) => `Votou no próprio nome ${times(a.count)}` },
  perseguidor: { name: 'Perseguidor', why: (a, target) => `Votou ${times(a.count)} em ${target ?? 'uma pessoa só'}` },
  maria:       { name: 'Maria vai com as outras', why: (a) => `Foi com a maioria ${times(a.count)}` },
  'do-contra': { name: 'Do contra', why: (a) => `Deu um voto que ninguém mais deu ${times(a.count)}` },
  santinho:    { name: 'Santinho', why: (a) => (a.count === 0 ? 'Não recebeu nenhum voto' : `Só recebeu ${a.count} ${a.count === 1 ? 'voto' : 'votos'}`) },
  indeciso:    { name: 'Indeciso', why: (a) => `Trocou de voto ${times(a.count)}` },
}

function times(n: number) {
  return n === 1 ? '1 vez' : `${n} vezes`
}

/** Prêmios um por um; depois a coroa cai em quem venceu. */
export function OncaRevealView({
  result, players, onca, currentPlayerId, isHost, onReset, loading, hostNick, onSound, settled = false,
}: {
  result: NonNullable<GameState['result']>
  players: Player[]
  onca: OncaState | null
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
  onSound?: (sound: GameSound) => void
  /** A TV já revelou: mostra o final direto. */
  settled?: boolean
}) {
  const byId = new Map(players.map((p) => [p.id, p]))
  const awards = (result.oncaAwards ?? []).filter((a) => a.playerIds.some((id) => byId.has(id)))
  const [step, skip] = useSteps(awards.map((_, i) => (i === 0 ? FIRST_AWARD_MS : PER_AWARD_MS)).concat(awards.length ? PER_AWARD_MS : []))
  const crowned = settled || step >= (awards.length ? awards.length + 1 : 0)
  const winners = (result.winnerPlayerIds ?? []).map((id) => byId.get(id)).filter((p): p is Player => !!p)

  const hasWinner = winners.length > 0
  const cardsOf = (id: string) => (result.oncaCards ?? []).filter((c) => c.shares[id])
  const mine = cardsOf(currentPlayerId)
  const played = !!onca && currentPlayerId in onca.scores
  useEffect(() => { if (step > 0 && !crowned) onSound?.('premio') }, [step, crowned, onSound])
  useEffect(() => { if (crowned && hasWinner) onSound?.('coroa') }, [crowned, hasWinner, onSound])
  useEffect(() => {
    if (!crowned || !hasWinner) return
    confetti({
      disableForReducedMotion: true, particleCount: 110, spread: 75, origin: { y: 0.4 },
      colors: ['#F4B53F', '#EA5A41', '#FFFFFF', '#141414'],
    })
  }, [crowned, hasWinner])

  const awardList = (
    <ul className="tally">
      {awards.slice(0, crowned ? awards.length : step).map((a) => {
        const owners = a.playerIds.map((id) => byId.get(id)).filter((p): p is Player => !!p)
        return (
          <li key={a.id} className="onca-award">
            <span className="tally-voters">
              {owners.slice(0, 3).map((p) => <span key={p.id}><Avatar nick={p.nick} color={p.color} size={50} shadow={false} /></span>)}
            </span>
            <span className="tally-name">
              <strong>{AWARDS[a.id].name}</strong>
              <small><b>{owners.map((p) => p.nick).join(', ')}</b>. {AWARDS[a.id].why(a, a.targetId ? byId.get(a.targetId)?.nick : undefined)}</small>
            </span>
          </li>
        )
      })}
    </ul>
  )

  if (!crowned) {
    return (
      <div className="phase">
        <h2 className="phase-title">Antes da coroa, os prêmios</h2>
        <div aria-live="polite">{awardList}</div>
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--ghost cml-btn--big" onClick={skip}>Pular pra coroa</button>
        </ActionBar>
      </div>
    )
  }

  return (
    <div className="phase phase--center">
      <WinnerHero winners={winners} title={hasWinner ? winners.map((p) => p.nick).join(' e ') : 'Ninguém levou carta dessa vez'}>
        {hasWinner && (
          <p className="phase-lead">
            {winners.length > 1 ? 'Amigos da Onça oficiais' : 'Amigo da Onça oficial'}, com {formatCards(onca?.scores[winners[0].id] ?? 0)} cartas
            {winners.some((p) => p.id === currentPlayerId) ? '. É você mesmo.' : ''}
          </p>
        )}
      </WinnerHero>

      {played && result.oncaCards && (
        <section>
          <h3 className="cml-label">As cartas que você levou</h3>
          {mine.length > 0
            ? <OncaDeck cards={mine} ownerId={currentPlayerId} label="As cartas que você levou" />
            : <p className="phase-lead">Nenhuma. Ninguém achou que era a sua cara.</p>}
        </section>
      )}

      {winners.filter((w) => w.id !== currentPlayerId).map((w) => {
        const cards = cardsOf(w.id)
        return cards.length > 0 && (
          <section key={w.id}>
            <h3 className="cml-label">As cartas de {w.nick}</h3>
            <OncaFan cards={cards} />
          </section>
        )
      })}

      {awards.length > 0 && (
        <section>
          <h3 className="cml-label">Prêmios</h3>
          {awardList}
        </section>
      )}
      {onca && <OncaScoreboard onca={onca} players={players} winners={winners.map((w) => w.id)} />}

      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
