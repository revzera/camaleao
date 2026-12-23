import type { ReactNode } from 'react'

type Tone = 'gold' | 'neutral' | 'impostor' | 'success' | 'info' | 'paper'

interface BadgeProps {
  tone?: Tone
  children: ReactNode
  style?: React.CSSProperties
}

const toneStyle: Record<Tone, React.CSSProperties> = {
  gold:     { background: 'var(--color-marigold)', color: '#141414' },
  neutral:  { background: 'var(--color-paper-3)',  color: 'var(--color-ink)' },
  impostor: { background: 'var(--color-tomato)',   color: '#141414' },
  success:  { background: 'var(--color-teal)',     color: '#141414' },
  info:     { background: 'var(--color-paper-2)',   color: '#FFFFFF' },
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
        lineHeight: 1.2,
        border: 'var(--edge)',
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
