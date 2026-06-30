import { Avatar } from './avatar'

interface VoteOptionProps {
  nick: string
  color: string
  selected: boolean
  onSelect: () => void
  tilt?: number
  disabled?: boolean
}

export function VoteOption({ nick, color, selected, onSelect, tilt = 0, disabled }: VoteOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      style={{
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
        transition: 'transform 0.12s cubic-bezier(0.2,0,0.1,1), box-shadow 0.12s cubic-bezier(0.2,0,0.1,1)',
        minHeight: 110,
        opacity: disabled ? 0.5 : 1,
      }}
    >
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
          color: selected ? 'var(--color-ink)' : 'var(--color-ink)',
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
