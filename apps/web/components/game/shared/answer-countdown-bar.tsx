'use client'

import { useCallback, useEffect, useState } from 'react'

export function TimeBar({ pct, urgent, children }: { pct: number; urgent: boolean; children: React.ReactNode }) {
  return (
    <div className={`timebar ${urgent ? 'is-urgent' : ''}`}>
      <span className="timebar-track"><span suppressHydrationWarning style={{ width: `${pct}%` }} /></span>
      <span className="timebar-text" suppressHydrationWarning>{children}</span>
    </div>
  )
}

/** Barra horizontal de contagem regressiva — puramente visual, dirigida por
 * `game.turnExpiresAt`/`game.answerTimeSec` (genéricos no engine). NUNCA
 * dispara nada sozinha: quem fecha o turno/rodada vencida é sempre o
 * servidor (resolveExpiredTimers, chamado a cada poll de qualquer jogador).
 * Um cliente disparando isso localmente já causou um bug real em produção —
 * relógios de dispositivos diferentes desincronizam o fechamento e criam uma
 * corrida com o próprio envio da resposta (ver [[project-quem-sabe-mais]]). */
export function AnswerCountdownBar({ expiresAt, totalSec }: { expiresAt: number; totalSec: number }) {
  const getSecsLeft = useCallback(() => Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)), [expiresAt])
  const [secsLeft, setSecsLeft] = useState(getSecsLeft)

  useEffect(() => {
    // Estado inicial já vem certo de `useState(getSecsLeft)` — só precisa
    // recalcular quando `expiresAt` mudar (novo turno/rodada) via re-render
    // normal do valor inicial do useState, então o intervalo só cuida do tick.
    const id = setInterval(() => setSecsLeft(getSecsLeft()), 500)
    return () => clearInterval(id)
  }, [expiresAt, getSecsLeft])

  const pct = totalSec > 0 ? Math.max(0, Math.min(100, (secsLeft / totalSec) * 100)) : 0
  return <TimeBar pct={pct} urgent={secsLeft <= 5}>{secsLeft}s restantes</TimeBar>
}
