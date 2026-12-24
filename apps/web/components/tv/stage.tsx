'use client'

import { useLayoutEffect, useState, type ReactNode } from 'react'
import { Table } from '@/components/ui/table'

export const STAGE = { w: 1280, h: 720 }

/** Palco fixo de 1280x720 que estica até caber: a TV fica igual em HD, Full HD
 *  e 4K, e as peças do celular (cartas, rostos) entram aqui sem mudar nada. */
export function TvStage({ modeId, children }: { modeId?: string | null; children: ReactNode }) {
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE.w, window.innerHeight / STAGE.h))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return (
    <Table as="main" modeId={modeId} className="tv">
      <div className="tv-stage" style={{ width: STAGE.w, height: STAGE.h, transform: `translate(-50%, -50%) scale(${scale})` }}>
        {children}
      </div>
    </Table>
  )
}
