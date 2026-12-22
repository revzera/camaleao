'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Puxar a tela pra baixo recarrega o app — essencial no PWA instalado (modo
 * standalone), onde o bounce nativo do navegador some. pulltorefreshjs é a
 * lib mais usada/madura pra isso (framework-agnostic, sem dependências).
 */
export function PullToRefresh() {
  // Na sala não: o gesto apagava a resposta sendo digitada, e a tela já se
  // atualiza sozinha.
  const inRoom = usePathname()?.startsWith('/room') ?? false

  useEffect(() => {
    if (inRoom) return
    let ptr: typeof import('pulltorefreshjs') | null = null
    let cancelled = false

    import('pulltorefreshjs').then((mod) => {
      if (cancelled) return
      ptr = mod
      ptr.init({
        mainElement: 'body',
        distThreshold: 60,
        distMax: 90,
        distReload: 50,
        onRefresh() {
          window.location.reload()
        },
        instructionsPullToRefresh: 'Puxe pra atualizar',
        instructionsReleaseToRefresh: 'Solte pra atualizar',
        instructionsRefreshing: 'Atualizando…',
      })
    })

    return () => {
      cancelled = true
      ptr?.destroyAll()
    }
  }, [inRoom])

  return null
}
