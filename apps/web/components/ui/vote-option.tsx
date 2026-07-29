import { Check } from 'lucide-react'
import { Avatar } from './avatar'

interface VoteOptionProps {
  nick: string
  color: string
  selected: boolean
  dimmed?: boolean
  onSelect: () => void
  tilt?: number
  disabled?: boolean
}

export function VoteOption({ nick, color, selected, dimmed, onSelect, tilt = 0, disabled }: VoteOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: '18px 12px 14px',
        background: selected ? color : 'var(--color-paper)',
        border: '2.5px solid var(--color-ink)',
        borderRadius: 'var(--radius-card)',
        boxShadow: selected ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard-sm)',
        transform: selected ? 'translate(-1px, -1px)' : 'translate(2px, 2px)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'transform 0.12s cubic-bezier(0.2,0,0.1,1), box-shadow 0.12s, opacity 0.2s, background 0.18s',
        minHeight: 110,
        opacity: disabled ? 0.5 : dimmed ? 0.28 : 1,
      }}
    >
      {selected && (
        <div
          style={{
            position: 'absolute', top: 8, right: 8,
            width: 22, height: 22, borderRadius: '50%',
            background: 'var(--color-ink)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Check size={12} color="var(--color-paper)" />
        </div>
      )}
      <Avatar
        nick={nick}
        color={selected ? 'var(--color-paper)' : color}
        size={52}
        tilt={tilt}
        shadow={false}
      />
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 14,
          color: 'var(--color-ink)',
          textAlign: 'center',
          lineHeight: 1.2,
          wordBreak: 'break-word',
        }}
      >
        {nick}
      </span>
    </button>
  )
}
