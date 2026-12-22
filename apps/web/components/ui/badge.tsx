import type { ReactNode } from 'react'

type Tone = 'gold' | 'neutral' | 'impostor' | 'success' | 'info' | 'paper'

interface BadgeProps {
  tone?: Tone
  children: ReactNode
  style?: React.CSSProperties
}

const toneStyle: Record<Tone, React.CSSProperties> = {
  gold:     { background: 'var(--color-marigold)', color: '#211B14' },
  neutral:  { background: 'var(--color-paper-3)',  color: 'var(--color-ink)' },
  impostor: { background: 'var(--color-tomato)',   color: '#211B14' },
  success:  { background: 'var(--color-teal)',     color: '#211B14' },
  info:     { background: 'var(--color-indigo)',   color: '#F6EDDC' },
  paper:    { background: 'var(--color-paper)',    color: 'var(--color-ink)' },
}

export function Badge({ tone = 'gold', children, style }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        fontFamily: 'var(--font-display)',
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        lineHeight: 1.2,
        border: '2px solid var(--color-ink)',
        borderRadius: 'var(--radius-tag)',
        padding: '3px 9px',
        ...toneStyle[tone],
        ...style,
      }}
    >
      {children}
    </span>
  )
}
