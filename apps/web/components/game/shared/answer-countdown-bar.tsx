'use client'

import { useCallback, useEffect, useState } from 'react'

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
  const urgent = secsLeft <= 5

  return (
    <div>
      <div style={{ height: 6, background: 'var(--color-paper-3)', borderRadius: 99, overflow: 'hidden', border: '1.5px solid var(--color-ink)' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: urgent ? 'var(--color-tomato)' : 'var(--color-marigold)',
          transition: 'width 0.5s linear, background 0.3s',
          borderRadius: 99,
        }} />
      </div>
      <p style={{
        margin: '6px 0 0',
        textAlign: 'center',
        fontSize: 13,
        fontWeight: 700,
        color: urgent ? 'var(--color-tomato)' : 'var(--color-ink-soft)',
        fontFamily: 'var(--font-display)',
      }}>
        {secsLeft}s restantes
      </p>
    </div>
  )
}
