import type { ReactNode } from 'react'

/** Ação principal sempre ao alcance do polegar: gruda no pé da tela enquanto o
 *  resto rola por trás. Usar como último filho da fase. */
export function ActionBar({ children }: { children: ReactNode }) {
  return <div className="cml-action-bar">{children}</div>
}

/** O que o host faz no fim da partida; pra quem não é host, de quem se espera. */
export function ReplayBar({
  isHost, hostNick, onReset, loading, children,
}: {
  isHost: boolean
  hostNick?: string
  onReset: () => void
  loading: boolean
  children: ReactNode
}) {
  return (
    <ActionBar>
      {isHost ? (
        <button type="button" className="cml-btn cml-btn--accent cml-btn--big" onClick={onReset} disabled={loading}>
          {children}
        </button>
      ) : (
        <p className="cml-bar-note">Esperando {hostNick ?? 'o host'} começar outra</p>
      )}
    </ActionBar>
  )
}
