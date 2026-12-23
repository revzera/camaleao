import { useEffect } from 'react'

/** Mantém a tela acesa durante a partida. O navegador solta a trava quando a aba
 *  sai de vista, então pede de novo na volta. Sem suporte, não faz nada. */
export function useWakeLock(active = true) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let cancelled = false

    async function acquire() {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (cancelled) next.release().catch(() => {})
        else lock = next
      } catch { /* bateria fraca ou permissão negada: segue sem */ }
    }

    acquire()
    document.addEventListener('visibilitychange', acquire)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', acquire)
      lock?.release().catch(() => {})
    }
  }, [active])
}
