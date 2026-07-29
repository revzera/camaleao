import type { ReactNode } from 'react'

type Tone = 'gold' | 'neutral' | 'impostor' | 'success' | 'info' | 'paper'

interface BadgeProps {
  tone?: Tone
  children: ReactNode
  style?: React.CSSProperties
}

const toneStyle: Record<Tone, React.CSSProperties> = {
  gold:     { background: 'var(--color-marigold)', color: 'var(--color-ink)' },
  neutral:  { background: 'var(--color-paper-3)',  color: 'var(--color-ink)' },
  impostor: { background: 'var(--color-tomato)',   color: 'var(--color-paper)' },
  success:  { background: 'var(--color-teal)',     color: 'var(--color-paper)' },
  info:     { background: 'var(--color-indigo)',   color: 'var(--color-paper)' },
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
        fontSize: 11,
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
