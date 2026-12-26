'use client'

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

const TIMEOUT_MS = 8000

/**
 * Uma consulta por vez. Pedidos que chegam no meio viram UMA só, feita logo
 * depois: com 20 votos seguidos, cada celular consulta poucas vezes, e uma
 * resposta atrasada nunca volta a tela no tempo, porque nunca há duas a caminho.
 * A promessa devolvida só termina quando chega algo pedido DEPOIS da chamada.
 */
export function createRefresher(work: (signal: AbortSignal) => Promise<void>, timeoutMs = TIMEOUT_MS): () => Promise<void> {
  let running: Promise<void> | null = null
  let next: Promise<void> | null = null

  function start(): Promise<void> {
    const abort = new AbortController()
    // Celular que dorme no meio do pedido pode deixar ele pendurado pra sempre.
    const timer = setTimeout(() => abort.abort(), timeoutMs)
    running = work(abort.signal).catch(() => {}).finally(() => {
      clearTimeout(timer)
      running = null
    })
    return running
  }

  return function refresh() {
    if (!running) return start()
    next ??= running.then(() => {
      next = null
      return start()
    })
    return next
  }
}

/**
 * Consulta de tempos em tempos e na hora em que a pessoa volta pro app ou a
 * internet volta. Com a tela apagada não consulta: só gasta bateria e dados.
 */
export function useLiveRefresh(work: (signal: AbortSignal) => Promise<void>, { everyMs, on = true }: { everyMs: number; on?: boolean }): () => Promise<void> {
  const workRef = useRef(work)
  useLayoutEffect(() => { workRef.current = work })
  const runner = useRef<(() => Promise<void>) | null>(null)
  const run = useCallback(() => {
    runner.current ??= createRefresher((signal) => workRef.current(signal))
    return runner.current()
  }, [])
  const refresh = useCallback(() => (on ? run() : Promise.resolve()), [on, run])

  useEffect(() => {
    if (!on) return
    const back = () => { if (!document.hidden) run() }
    const id = setInterval(back, everyMs)
    document.addEventListener('visibilitychange', back)
    window.addEventListener('pageshow', back)
    window.addEventListener('online', back)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', back)
      window.removeEventListener('pageshow', back)
      window.removeEventListener('online', back)
    }
  }, [on, run, everyMs])

  return refresh
}

/** A resposta trouxe algo novo? Os relógios do servidor mudam sempre e não contam. */
export function createChangeCheck(): (body: string) => boolean {
  let last = ''
  return (body) => {
    const key = body.replace(/"(serverNow|asOf)":\d+/g, '')
    if (key === last) return false
    last = key
    return true
  }
}
