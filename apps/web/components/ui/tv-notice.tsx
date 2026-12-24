'use client'

import { useEffect, useState } from 'react'
import { MonitorOff, MonitorPlay } from 'lucide-react'
import type { TvStatus } from '@/lib/game/tv-status'

/** Recarregar a página da TV derruba e volta em instantes: não vale assustar. */
const GRACE_MS = 4000
const SHOW_MS = 6000

/** A TV está valendo? Liga na hora; desliga só depois de uma folga. */
export function useTvOn(tv: TvStatus | undefined): boolean {
  const [on, setOn] = useState(tv === 'on')
  if (tv === 'on' && !on) setOn(true)
  useEffect(() => {
    if (tv === 'on') return
    const t = setTimeout(() => setOn(false), GRACE_MS)
    return () => clearTimeout(t)
  }, [tv])
  return on
}

export function TvNotice({ on }: { on: boolean }) {
  const [was, setWas] = useState(on)
  const [text, setText] = useState<'on' | 'off' | null>(null)
  if (was !== on) {
    setWas(on)
    setText(on ? 'on' : 'off')
  }
  useEffect(() => {
    if (!text) return
    const t = setTimeout(() => setText(null), SHOW_MS)
    return () => clearTimeout(t)
  }, [text])
  return (
    <div className="lobby-notice" role="status">
      {text && <span key={text}>{text === 'on' ? <><MonitorPlay size={18} aria-hidden /> A TV está ligada</> : <><MonitorOff size={18} aria-hidden /> A TV saiu, segue por aqui</>}</span>}
    </div>
  )
}
