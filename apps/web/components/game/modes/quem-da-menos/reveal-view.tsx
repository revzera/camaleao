'use client'

import './quem-da-menos.css'
import { useEffect } from 'react'
import { RotateCcw } from 'lucide-react'
import confetti from 'canvas-confetti'
import { ReplayBar } from '@/components/ui/action-bar'
import { WinnerHero } from '@/components/table/winner-hero'
import type { GameState, Player } from '@/components/game/game-types'
import type { LeilaoState } from '@/lib/game/modes/quem-da-menos'
import { LEILAO_TEAMS } from '@/lib/game/modes/quem-da-menos-rules'
import { endLines } from './lines'
import { teamStyle } from './word-slots'

export function LeilaoRevealView({ result, players, leilao, currentPlayerId, isHost, onReset, loading, hostNick }: {
  result: NonNullable<GameState['result']>
  players: Player[]
  leilao: LeilaoState | null
  currentPlayerId: string
  isHost: boolean
  onReset: () => void
  loading: boolean
  hostNick?: string
}) {
  const winners = players.filter((p) => result.winnerPlayerIds?.includes(p.id))
  const hasWinner = winners.length > 0
  const mine = result.winnerPlayerIds?.includes(currentPlayerId)
  const side = leilao && leilao.scores[1] > leilao.scores[0] ? 1 : 0
  const color = LEILAO_TEAMS[side].color
  useEffect(() => {
    if (hasWinner) confetti({ disableForReducedMotion: true, particleCount: 110, spread: 75, origin: { y: 0.4 }, colors: ['#FFC145', color, '#FFFFFF', '#141414'] })
  }, [hasWinner, color])
  const nick = (id: string) => (id === currentPlayerId ? 'Você' : players.find((p) => p.id === id)?.nick ?? 'Quem saiu')
  return (
    <div className="phase phase--center">
      <WinnerHero disc winners={winners} title={!hasWinner ? 'Ninguém ganhou' : mine ? 'Seu time ganhou!' : `Time ${LEILAO_TEAMS[side].name} ganhou`}>
        <p className="phase-lead">{hasWinner ? `Fechou em ${result.reason}.` : `${result.reason}.`}</p>
      </WinnerHero>
      {leilao && endLines(leilao, nick).map((line) => <p key={line} className="lei-highlight">{line}</p>)}
      {leilao && leilao.history.length > 0 && (
        <section>
          <h3 className="cml-label">As palavras</h3>
          <ol className="lei-history">
            {leilao.history.map((h, i) => (
              <li key={i} style={teamStyle(h.won)}><strong>{h.word}</strong><span>{nick(h.pivotId)} {h.hitAt !== null ? `acertou na ${h.hitAt} de ${h.of}` : `errou com ${h.of}`}</span><b>{LEILAO_TEAMS[h.won].name}</b></li>
            ))}
          </ol>
        </section>
      )}
      <ReplayBar isHost={isHost} hostNick={hostNick} onReset={onReset} loading={loading}><RotateCcw size={19} /> Jogar de novo</ReplayBar>
    </div>
  )
}
