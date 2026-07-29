import type { ReactNode } from 'react'

interface GameHeaderProps {
  eyebrow: string
  title: string
  action?: ReactNode
  color?: string
}

export function GameHeader({
  eyebrow,
  title,
  action,
  color = 'var(--color-tomato)',
}: GameHeaderProps) {
  return (
    <header
      style={{
        background: color,
        borderBottom: '2.5px solid var(--color-ink)',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}
    >
      <div>
        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-ink)',
            margin: 0,
            lineHeight: 1.2,
          }}
        >
          {eyebrow}
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
            margin: 0,
            lineHeight: 1,
          }}
        >
          {title}
        </h1>
      </div>
      {action && <div>{action}</div>}
    </header>
  )
}
