'use client'

import { useEffect } from 'react'
import { Crown, RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ActionBar, ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import type { GameState, OncaAward, OncaState, Player } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import { OncaScoreboard, formatCards, useSteps } from './parts'

const FIRST_AWARD_MS = 700
const PER_AWARD_MS = 2200

const AWARDS: Record<OncaAward['id'], { name: string; why: (a: OncaAward, target?: string) => string }> = {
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
  result, players, onca, currentPlayerId, isHost, onReset, loading, hostNick, onSound,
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
}) {
  const byId = new Map(players.map((p) => [p.id, p]))
  const awards = (result.oncaAwards ?? []).filter((a) => a.playerIds.some((id) => byId.has(id)))
  const [step, skip] = useSteps(awards.map((_, i) => (i === 0 ? FIRST_AWARD_MS : PER_AWARD_MS)).concat(awards.length ? PER_AWARD_MS : []))
  const crowned = step >= (awards.length ? awards.length + 1 : 0)
  const winners = (result.winnerPlayerIds ?? []).map((id) => byId.get(id)).filter((p): p is Player => !!p)

  const hasWinner = winners.length > 0
  useEffect(() => { if (step > 0 && !crowned) onSound?.('premio') }, [step, crowned, onSound])
  useEffect(() => { if (crowned && hasWinner) onSound?.('coroa') }, [crowned, hasWinner, onSound])
  useEffect(() => {
    if (!crowned || !hasWinner) return
    confetti({
      disableForReducedMotion: true, particleCount: 110, spread: 75, origin: { y: 0.4 },
      colors: ['#F4B53F', '#EA5A41', '#F6EDDC', '#211B14'],
    })
  }, [crowned, hasWinner])

  const awardList = (
    <ul className="onca-awards">
      {awards.slice(0, crowned ? awards.length : step).map((a) => {
        const owners = a.playerIds.map((id) => byId.get(id)).filter((p): p is Player => !!p)
        return (
          <li key={a.id} className="onca-award">
            <span className="onca-award-faces">
              {owners.slice(0, 3).map((p) => <Avatar key={p.id} nick={p.nick} color={p.color} size={46} shadow={false} />)}
            </span>
            <span style={{ minWidth: 0 }}>
              <span className="onca-award-name">{AWARDS[a.id].name}</span>
              <strong>{owners.map((p) => p.nick).join(', ')}</strong>
              <span>{AWARDS[a.id].why(a, a.targetId ? byId.get(a.targetId)?.nick : undefined)}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )

  if (!crowned) {
    return (
      <>
        <h2 className="onca-title">Antes da coroa, os prêmios</h2>
        <div aria-live="polite">{awardList}</div>
        <ActionBar>
          <button type="button" className="cml-btn cml-btn--outline cml-btn--big" onClick={skip}>Pular pra coroa</button>
        </ActionBar>
      </>
    )
  }

  return (
    <>
      <div className="onca-coronation">
        {hasWinner ? (
          <>
            <div className="onca-winner-faces">
              {winners.map((p) => (
                <span key={p.id} className="onca-crowned">
                  <Crown className="onca-crown" size={winners.length > 1 ? 44 : 62} fill="#F4B53F" color="#211B14" strokeWidth={1.8} aria-hidden />
                  <Avatar nick={p.nick} color={p.color} size={winners.length > 1 ? 88 : 128} />
                </span>
              ))}
            </div>
            <h2 className="onca-title">{winners.map((p) => p.nick).join(' e ')}</h2>
            <p className="onca-official">{winners.length > 1 ? 'Amigos da Onça oficiais' : 'Amigo da Onça oficial'}</p>
            <p className="onca-coronation-note">
              {winners.some((p) => p.id === currentPlayerId) ? 'É você mesmo. ' : ''}
              {formatCards(onca?.scores[winners[0].id] ?? 0)} cartas
            </p>
          </>
        ) : (
          <h2 className="onca-title">Ninguém levou carta dessa vez</h2>
        )}
      </div>

      {awards.length > 0 && (
        <section>
          <h3 className="cml-label">Prêmios</h3>
          {awardList}
        </section>
      )}
      {onca && <OncaScoreboard onca={onca} players={players} />}

      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </>
  )
}
