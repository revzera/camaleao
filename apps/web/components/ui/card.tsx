import type { ReactNode } from 'react'

type Variant = 'default' | 'sunken' | 'accent' | 'gold' | 'teal'

interface CardProps {
  variant?: Variant
  tilt?: number
  padding?: number | string
  children: ReactNode
  style?: React.CSSProperties
  onClick?: () => void
  shadow?: 'sm' | 'md' | 'lg' | 'none'
}

const variantBg: Record<Variant, string> = {
  default: 'var(--color-paper)',
  sunken:  'var(--color-paper-2)',
  accent:  'var(--color-tomato)',
  gold:    'var(--color-marigold)',
  teal:    'var(--color-teal)',
}

const shadowMap = {
  sm:   'var(--shadow-hard-sm)',
  md:   'var(--shadow-hard)',
  lg:   'var(--shadow-hard-lg)',
  none: 'none',
}

export function Card({
  variant = 'default',
  tilt = 0,
  padding = 16,
  children,
  style,
  onClick,
  shadow = 'md',
}: CardProps) {
  return (
    <div
      className={variant === 'gold' || variant === 'accent' || variant === 'teal' ? 'on-accent' : undefined}
      onClick={onClick}
      style={{
        background: variantBg[variant],
        border: '2.5px solid var(--color-ink)',
        borderRadius: 'var(--radius-card)',
        boxShadow: shadowMap[shadow],
        padding,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
