'use client'

import { useEffect } from 'react'

/**
 * Puxar a tela pra baixo recarrega o app — essencial no PWA instalado (modo
 * standalone), onde o bounce nativo do navegador some. pulltorefreshjs é a
 * lib mais usada/madura pra isso (framework-agnostic, sem dependências).
 */
export function PullToRefresh() {
  useEffect(() => {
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
  }, [])

  return null
}
