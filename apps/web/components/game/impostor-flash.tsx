'use client'

import { useState } from 'react'
import { VenetianMask } from 'lucide-react'

/** Só no modo online: aparece, avisa "Você é o Impostor" e sai sozinho,
 *  deixando a carta secreta (já aberta) no lugar de sempre. */
export function ImpostorFlash({ show, onDone }: { show: boolean; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)

  if (!show) return null

  return (
    <div
      className="impostor-flash"
      onAnimationEnd={() => {
        if (!leaving) {
          setLeaving(true)
          return
        }
        onDone()
      }}
      style={{
        animation: leaving
          ? 'impostor-flash-out 0.4s ease forwards'
          : 'impostor-flash-in 2.3s cubic-bezier(0.2,0,0.1,1) forwards',
      }}
    >
      <VenetianMask size={34} aria-hidden />
      <p><small>Atenção</small><strong>Você é o Impostor</strong></p>
    </div>
  )
}
