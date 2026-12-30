'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Tv } from 'lucide-react'

export function LookAtTv({ children }: { children?: ReactNode }) {
  return (
    <div className="tv-watch" role="status">
      <Tv size={72} strokeWidth={2} aria-hidden />
      <h2>Olhe pra TV</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

/** Está na hora de a TV contar? Serve pra quando não só a tela, mas também o
 *  título e o som do celular entregariam o resultado. */
export function useTvTelling(on: boolean, telling: boolean, ms: number): boolean {
  const [over, setOver] = useState(false)
  useEffect(() => {
    if (!telling) return
    const t = setTimeout(() => setOver(true), ms)
    return () => { clearTimeout(t); setOver(false) }
  }, [telling, ms])
  return on && telling && !over
}

/** Segura o resultado no celular até a TV terminar de revelar. Se a TV cair no
 *  meio (`on` vira falso), mostra na hora. */
export function TvHold({ on, ms, children }: { on: boolean; ms: number; children: ReactNode }) {
  const [over, setOver] = useState(false)
  // Já mostrou aqui: a TV que liga ou volta no meio não esconde mais.
  if (!on && !over) setOver(true)
  useEffect(() => {
    const at = Date.now()
    const t = setTimeout(() => setOver(true), ms)
    // Bloqueado, o celular para de contar.
    const wake = () => { if (!document.hidden && Date.now() - at >= ms) setOver(true) }
    document.addEventListener('visibilitychange', wake)
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', wake) }
  }, [ms])
  return on && !over ? <LookAtTv /> : children
}
