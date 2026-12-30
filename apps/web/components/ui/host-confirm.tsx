'use client'

import './host-confirm.css'
import { useState } from 'react'

/** Botão do host que mexe na rodada de todo mundo: sempre pede confirmação.
 *  "Esperar" cobre o meio do botão, então tocar duas vezes no mesmo lugar
 *  nunca confirma. Passe `key` com a rodada, pra pergunta não sobrar na próxima. */
export function HostConfirm({ label, confirm, onConfirm, loading }: {
  label: string
  confirm: string
  onConfirm: () => void
  loading: boolean
}) {
  const [asking, setAsking] = useState(false)
  if (!asking) return <button type="button" className="cml-btn cml-btn--ghost host-confirm-open" onClick={() => setAsking(true)}>{label}</button>
  return (
    <div className="host-confirm">
      <button type="button" className="cml-btn cml-btn--ghost" onClick={() => setAsking(false)}>Esperar</button>
      <button type="button" className="cml-btn cml-btn--accent" disabled={loading} onClick={onConfirm}>{confirm}</button>
    </div>
  )
}

export const closeLabel = (missing: number) => `Fechar sem esperar (${missing === 1 ? 'falta 1' : `faltam ${missing}`})`
