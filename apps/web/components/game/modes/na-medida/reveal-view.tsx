'use client'

import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { Avatar } from '@/components/ui/avatar'
import { WinnerHero } from '@/components/table/winner-hero'
import type { GameState, Player } from '@/components/game/game-types'
import type { MedidaState } from '@/lib/game/modes/na-medida'
import { bullseyeLine, standings } from './standings'
import './na-medida.css'

export function MedidaRevealView({ result, players, medida, currentPlayerId, isHost, onReset, loading, hostNick }: {
  result: NonNullable<GameState['result']>
  players: Player[]
  medida: MedidaState | null
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
}) {
  const rows = medida ? standings(medida, players) : []
  const winnerIds = result.winnerPlayerIds ?? []
  const winners = players.filter((p) => winnerIds.includes(p.id))
  const hasWinner = winners.length > 0
  useEffect(() => {
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 110, spread: 75, origin: { y: 0.4 }, colors: ['#45E3D3', '#A81C78', '#FFFFFF', '#141414'] })
  }, [hasWinner])
  const nick = (id: string) => (id === currentPlayerId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Quem saiu')

  const clearest = medida?.highlights?.clearest
  const author = players.find((p) => p.id === clearest?.playerId)

  return (
    <div className="phase phase--center">
      <WinnerHero disc winners={winners} title={hasWinner ? winners.map((p) => nick(p.id)).join(' e ') : 'Ninguém ganhou'}>
        <p className="phase-lead">{hasWinner ? `Na medida, com ${result.reason}.` : `${result.reason}.`}</p>
      </WinnerHero>
      {clearest && (
        <figure className="med-best">
          <figcaption>{author && <Avatar nick={author.nick} color={author.color} size={34} shadow={false} disc />}<span>O exemplo mais claro foi {!author ? 'de quem saiu' : author.id === currentPlayerId ? 'o seu' : `de ${author.nick}`}</span></figcaption>
          <blockquote className={clearest.clue.length > 26 ? 'is-long' : undefined}>{clearest.clue}</blockquote>
        </figure>
      )}
      {medida && bullseyeLine(medida, nick) && <p className="med-highlight">{bullseyeLine(medida, nick)}</p>}
      <section>
        <h3 className="cml-label">Classificação</h3>
        <ol className="tally">
          {rows.map(({ player: p, place, score }) => (
            <li key={p.id} className={winnerIds.includes(p.id) ? 'is-culprit' : undefined}>
              <span className="tally-score">{place}º</span>
              <Avatar nick={p.nick} color={p.color} size={44} shadow={false} disc />
              <span className="tally-name"><strong>{nick(p.id)}</strong></span>
              <span className="tally-score">{score}</span>
            </li>
          ))}
        </ol>
      </section>
      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}>
        <RotateCcw size={19} /> Jogar de novo
      </ReplayBar>
    </div>
  )
}
