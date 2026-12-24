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

/** Segura o resultado no celular até a TV terminar de revelar. Se a TV cair no
 *  meio (`on` vira falso), mostra na hora. */
export function TvHold({ on, ms, children }: { on: boolean; ms: number; children: ReactNode }) {
  const [over, setOver] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setOver(true), ms)
    return () => clearTimeout(t)
  }, [ms])
  return on && !over ? <LookAtTv /> : children
}
