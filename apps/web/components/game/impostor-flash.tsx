'use client'

import { useState } from 'react'
import { VenetianMask } from 'lucide-react'

/**
 * Banner de revelação — só usado no modo online (ver §6 do plano de sessão
 * local/online). Aparece, avisa "Você é o Impostor" e sai sozinho, deixando o
 * SecretCard (já revelado, vermelho) fixo no lugar de sempre por baixo.
 */
export function ImpostorFlash({ show, onDone }: { show: boolean; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)

  if (!show) return null

  return (
    <div
      onAnimationEnd={() => {
        if (!leaving) {
          setLeaving(true)
          return
        }
        onDone()
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '16px 18px',
        borderRadius: 'var(--radius-card)',
        border: '2.5px solid var(--color-ink)',
        background: 'var(--color-tomato)',
        boxShadow: 'var(--shadow-hard-lg)',
        animation: leaving
          ? 'impostor-flash-out 0.4s ease forwards'
          : 'impostor-flash-in 2.3s cubic-bezier(0.2,0,0.1,1) forwards',
        opacity: 0,
      }}
    >
      <span
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 44, height: 44, borderRadius: 14, flexShrink: 0,
          background: 'var(--color-ink)', border: '2px solid var(--color-ink)',
        }}
      >
        <VenetianMask size={22} color="var(--color-paper)" />
      </span>
      <div>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(246,237,220,0.85)' }}>
          Atenção
        </p>
        <p style={{ margin: '2px 0 0', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, letterSpacing: '-0.02em', color: 'var(--color-paper)' }}>
          Você é o Impostor
        </p>
      </div>
    </div>
  )
}
