import type { ReactNode } from 'react'

interface GameHeaderProps {
  eyebrow: string
  title: string
  action?: ReactNode
  /** A pessoa precisa agir agora: o título vira uma etiqueta na cor da carta. */
  alert?: boolean
}

export function GameHeader({ eyebrow, title, action, alert = false }: GameHeaderProps) {
  return (
    <header className="cml-header">
      <div style={{ minWidth: 0 }}>
        <p className="cml-header-eyebrow">{eyebrow}</p>
        <h1 className={alert ? 'cml-header-title cml-header-title--alert' : 'cml-header-title'}>{title}</h1>
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </header>
  )
}
