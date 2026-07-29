'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { VoteOption } from '@/components/ui/vote-option'
import type { GameState } from '@/components/game/game-types'

export function PhaseVoting({
  game,
  currentPlayerId,
  votedFor,
  loading,
  onVote,
  isHost,
  onForce,
}: {
  game: GameState
  currentPlayerId: string
  votedFor: string | null
  loading: boolean
  onVote: (id: string) => void
  isHost: boolean
  onForce: () => void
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <div style={{ textAlign: 'center' }}>
        <Badge tone="impostor">Votação</Badge>
        <h2
          style={{
            margin: '12px 0 0',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
          }}
        >
          Quem é o impostor?
        </h2>
      </div>

      {/* Timer bar */}
      <div>
        <div style={{ height: 6, background: 'var(--color-paper-3)', borderRadius: 99, overflow: 'hidden', border: '1.5px solid var(--color-ink)' }}>
          <div style={{
            height: '100%',
            width: `${timerPct}%`,
            background: shouldClose ? 'var(--color-tomato)' : urgent ? 'var(--color-tomato)' : 'var(--color-marigold)',
            transition: 'width 0.5s linear, background 0.3s',
            borderRadius: 99,
          }} />
        </div>
        <p style={{
          margin: '6px 0 0',
          textAlign: 'center',
          fontSize: 13,
          fontWeight: 700,
          color: shouldClose ? 'var(--color-tomato)' : urgent ? 'var(--color-tomato)' : 'var(--color-ink-soft)',
          fontFamily: 'var(--font-display)',
        }}>
          {shouldClose
            ? `Encerrando em ${closeCountdown}s…`
            : `${timeLeft}s restantes`}
        </p>
      </div>

      {/* Vote progress dots */}
      <div style={{ display: 'flex', gap: 5, justifyContent: 'center', flexWrap: 'wrap' }}>
        {game.players.slice(0, total).map((p) => {
          const hasVoted = votedSet.has(p.id)
          return (
            <span
              key={p.id}
              title={hasVoted ? p.nick : undefined}
              style={{
                width: 26, height: 12, borderRadius: 4,
                border: '2px solid var(--color-ink)',
                background: hasVoted ? p.color : 'var(--color-paper)',
                display: 'inline-block',
                transition: 'background 0.25s',
              }}
            />
          )
        })}
      </div>
      <p style={{ margin: '-8px 0 0', textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
        {count} de {total} votaram
      </p>

      {/* Vote grid — always visible */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {game.players
          .filter((p) => p.id !== currentPlayerId)
          .map((p, i) => (
            <VoteOption
              key={p.id}
              nick={p.nick}
              color={p.color}
              selected={votedFor === p.id}
              dimmed={!!votedFor && votedFor !== p.id}
              onSelect={() => !shouldClose && onVote(p.id)}
              tilt={i % 2 ? 4 : -4}
              disabled={loading || shouldClose}
            />
          ))}
      </div>

      {shouldClose && (
        <p style={{ textAlign: 'center', fontSize: 13, fontWeight: 600, color: 'var(--color-ink-soft)', margin: 0 }}>
          {allVoted ? 'Todos votaram!' : 'Tempo esgotado!'} Mudanças encerradas.
        </p>
      )}
    </div>
  )
}
