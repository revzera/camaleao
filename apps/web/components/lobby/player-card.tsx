'use client'

import { Crown, X } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'

interface Player {
  id: string
  nick: string
  color: string
  isHost: boolean
  connected: boolean
}

export function PlayerCard({
  player,
  isMe,
  tilt = 0,
  onKick,
}: {
  player: Player
  isMe: boolean
  tilt?: number
  onKick?: () => void
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: 'var(--color-paper)',
        border: '2.5px solid var(--color-ink)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-hard-sm)',
        padding: '10px 14px',
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
      }}
    >
      <Avatar
        nick={player.nick}
        color={player.color}
        size={40}
        connected={player.connected}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 15,
            fontWeight: 700,
            color: 'var(--color-ink)',
            margin: 0,
            letterSpacing: '-0.01em',
          }}
        >
          {player.nick}
          {isMe && (
            <span style={{ color: 'var(--color-ink-faint)', fontWeight: 500, fontSize: 13 }}>
              {' '}(você)
            </span>
          )}
        </p>
        {player.isHost && (
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-soft)',
              margin: '1px 0 0',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Crown size={11} />
            Host
          </p>
        )}
      </div>

      {onKick && (
        <button
          type="button"
          onClick={onKick}
          aria-label={`Kickar ${player.nick}`}
          style={{
            background: 'none',
            border: '2px solid var(--color-ink)',
            borderRadius: 8,
            width: 30,
            height: 30,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-ink)',
            opacity: 0.5,
            flexShrink: 0,
            transition: 'opacity 0.12s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.5')}
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
