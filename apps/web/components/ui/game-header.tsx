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
  // Índigo é o único fundo escuro do cabeçalho: texto claro. Nos outros, escuro.
  const text = color === 'var(--color-indigo)' ? '#F6EDDC' : '#211B14'
  return (
    <header
      style={{
        background: color,
        borderBottom: '2.5px solid var(--color-ink)',
        padding: 'calc(12px + env(safe-area-inset-top)) 20px 12px',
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
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: text,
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
            color: text,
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
