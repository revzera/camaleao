'use client'

import { useEffect } from 'react'
import { preload } from 'react-dom'
import type { GameState } from '@/components/game/game-types'
import type { GameSound } from '@/lib/hooks/use-game-sounds'
import type { PistasPrivate, PistasState } from '@/lib/game/modes/pistas'
import { boardArt } from './board-layout'
import { PhasePistasBoard } from './phase-board'
import { PhasePistasContest } from './phase-contest'
import { PhasePistasTable, type SendMove } from './phase-table'
import { useMyPistas } from './use-my-pistas'

/** Todas as fases do Pistas antes do resultado final. */
export function PhasePistas({ gameId, game, pistas, currentPlayerId, isHost, loading, onMove, onSound, onExpire, preview, onTv = false }: {
  gameId: string
  game: GameState
  pistas: PistasState
  currentPlayerId: string
  isHost: boolean
  loading: boolean
  onMove: SendMove
  onSound: (sound: GameSound) => void
  /** O prazo venceu: quem fecha é o servidor, no próximo pedido que chegar. */
  onExpire: () => void
  preview?: PistasPrivate
  /** Carta e tabuleiro estão na TV: aqui fica só o que a pessoa faz. */
  onTv?: boolean
}) {
  // Baixa o tabuleiro enquanto a carta rola, pra ele já aparecer pronto.
  preload(boardArt(pistas.goal).image, { as: 'image' })
  const mine = useMyPistas(gameId, pistas, currentPlayerId, preview)
  const expiresAt = game.turnExpiresAt
  useEffect(() => {
    if (!expiresAt) return
    // Um pouco depois, e espalhado, pra sala inteira não pedir no mesmo instante.
    const t = setTimeout(onExpire, Math.max(0, expiresAt - Date.now()) + 250 + Math.random() * 600)
    return () => clearTimeout(t)
  }, [expiresAt, onExpire])

  // O momento vai junto: um toque atrasado não vale na pista seguinte.
  const send: SendMove = (move) => onMove({ ...move, moment: pistas.moment })
  const shared = { pistas, players: game.players, meId: currentPlayerId, isHost, loading, onMove: send, onSound, onTv }

  if (game.phase === 'clueContest' && pistas.contest) return <PhasePistasContest {...shared} expiresAt={expiresAt} />
  if (game.phase === 'clueBoard' && pistas.outcome) return <PhasePistasBoard key={pistas.outcome.cardNumber} {...shared} />
  return <PhasePistasTable {...shared} phase={game.phase} mine={mine} expiresAt={expiresAt} />
}
