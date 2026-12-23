'use client'

import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { TableRing } from '@/components/table/table-ring'
import { GameCard } from '@/components/table/game-card'
import { TimeBar } from '@/components/game/shared/answer-countdown-bar'
import type { GameState } from '@/components/game/game-types'

export function PhaseVoting({
  game,
  currentPlayerId,
  votedFor,
  loading,
  onVote,
  isHost,
  onForce,
  card,
}: {
  game: GameState
  currentPlayerId: string
  votedFor: string | null
  loading: boolean
  onVote: (id: string) => void
  isHost: boolean
  onForce: () => void
  /** Carta secreta de quem está nesta tela. */
  card?: ReactNode
}) {
  const TOTAL_SECS = 30
  const CLOSE_SECS = 5

  const getSecsLeft = useCallback(() => {
    if (!game.votingExpiresAt) return TOTAL_SECS
    return Math.max(0, Math.ceil((game.votingExpiresAt - Date.now()) / 1000))
  }, [game.votingExpiresAt])

  const [timeLeft, setTimeLeft] = useState(getSecsLeft)
  const [closeCountdown, setCloseCountdown] = useState(CLOSE_SECS)
  const closeStarted = useRef(false)
  const closeCalledRef = useRef(false)
  const closeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const onForceRef = useRef(onForce)
  useEffect(() => { onForceRef.current = onForce }, [onForce])

  const total = game.eligibleVoters
  const count = game.voteCount
  const votedSet = new Set(game.votedPlayerIds)
  const allVoted = count >= total
  const timerDone = timeLeft <= 0
  const shouldClose = allVoted || timerDone
  const urgent = !shouldClose && timeLeft <= 10

  // Main countdown
  useEffect(() => {
    if (shouldClose) return
    const id = setInterval(() => setTimeLeft(getSecsLeft()), 500)
    return () => clearInterval(id)
  }, [shouldClose, getSecsLeft])

  // Close countdown — starts once
  useEffect(() => {
    if (!shouldClose || closeStarted.current) return
    closeStarted.current = true
    let count = CLOSE_SECS
    setCloseCountdown(count)
    closeIntervalRef.current = setInterval(() => {
      count -= 1
      setCloseCountdown(count)
      if (count <= 0) {
        if (closeIntervalRef.current) clearInterval(closeIntervalRef.current)
        if (isHost && !closeCalledRef.current) {
          closeCalledRef.current = true
          onForceRef.current()
        }
      }
    }, 1000)
  }, [shouldClose, isHost])

  useEffect(() => () => {
    if (closeIntervalRef.current) clearInterval(closeIntervalRef.current)
  }, [])

  const timerPct = shouldClose
    ? (closeCountdown / CLOSE_SECS) * 100
    : (timeLeft / TOTAL_SECS) * 100

  return (
    <div className="phase phase--fill">
      <h2 className="phase-title">Quem é o impostor?</h2>
      <TimeBar pct={timerPct} urgent={shouldClose || urgent}>
        {shouldClose ? `Encerrando em ${closeCountdown}s…` : `${timeLeft}s restantes`}
      </TimeBar>

      <TableRing
        people={game.players}
        meId={currentPlayerId}
        canPick={(p) => p.id !== currentPlayerId}
        onSeat={(p) => { if (!shouldClose && !loading) onVote(p.id) }}
        lit={(p) => p.id === votedFor}
        badge={(p) => (votedSet.has(p.id) ? <span className="seat-check" title="Já votou"><Check size={15} strokeWidth={4} /></span> : null)}
        toss={{ givenTo: votedFor, disabled: shouldClose, onAim: () => { try { navigator.vibrate?.(12) } catch { /* sem suporte */ } } }}
      >
        <GameCard art modeId={game.modeId} className="toss-card">É você!</GameCard>
      </TableRing>

      <p className="phase-status" role="status">
        <span>{count} de {total} votaram</span>
        <small>
          {shouldClose
            ? `${allVoted ? 'Todos votaram!' : 'Tempo esgotado!'} Mudanças encerradas.`
            : votedFor ? 'Dá pra trocar até fechar.' : 'Jogue a carta em quem está fingindo.'}
        </small>
      </p>
      {card}
    </div>
  )
}
