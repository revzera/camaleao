'use client'

import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { lookOf, tableStyle } from '@/lib/game/modes/look'

/** Fundo de toda tela: a mesa, na cor do jogo. */
export function Table({ modeId, as: Tag = 'div', className = '', style, children }: {
  modeId?: string | null
  as?: 'div' | 'main'
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const { table } = lookOf(modeId)
  // A barra do celular e o que fica fora da mesa (rolagem elástica) acompanham.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', table)
    document.documentElement.style.setProperty('--table', table)
  }, [table])
  return <Tag data-table="" className={`cml-table ${className}`} style={{ ...tableStyle(modeId), ...style }}>{children}</Tag>
}
