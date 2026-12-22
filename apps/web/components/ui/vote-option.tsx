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
      aria-pressed={selected}
      className={selected ? 'on-accent' : undefined}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: '14px 10px 12px',
        background: selected ? 'var(--color-marigold)' : 'var(--color-paper)',
        border: '2.5px solid var(--color-ink)',
        borderRadius: 'var(--radius-card)',
        boxShadow: selected ? 'var(--shadow-hard-lg)' : 'var(--shadow-hard-sm)',
        transform: selected ? 'translate(-1px, -1px)' : 'translate(2px, 2px)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'transform 0.12s cubic-bezier(0.2,0,0.1,1), box-shadow 0.12s, opacity 0.2s, background 0.18s',
        minHeight: 104,
        opacity: disabled ? 0.5 : dimmed ? 0.75 : 1,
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
        color={color}
        size={52}
        tilt={tilt}
        shadow={false}
      />
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 16,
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
