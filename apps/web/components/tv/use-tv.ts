'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { adjustExpiryTimestampsForClockOffset } from '@/components/game/clock-offset'
import { useExpiryRefetch } from '@/lib/hooks/use-expiry-refetch'
import type { TvState } from '@/lib/game/tv'
import type { GameWire } from '@/lib/game/wire'

const POLL_MS = 4000

function isOlder(a: TvState['game'], b: TvState['game'] | undefined) {
  return !!a && !!b && a.id === b.id && a.asOf < b.asOf
}

/** O que está na TV: consulta sempre e, a cada aviso da sala, na hora. */
export function useTvState(initial: TvState | null) {
  const [state, setState] = useState<TvState | null>(initial)
  const [offline, setOffline] = useState(false)
  const asked = useRef(0)
  const shown = useRef(0)
  const gameId = useRef(initial?.game?.id)
  useLayoutEffect(() => { gameId.current = state?.game?.id })

  const refetch = useCallback(async () => {
    const mine = ++asked.current
    const res = await fetch('/api/tv', { cache: 'no-store' }).catch(() => null)
    // Uma resposta atrasada não pode voltar a tela no tempo. Mas vale a mais
    // nova que JÁ chegou: com 20 votos seguidos sempre há outra a caminho.
    if (mine < shown.current) return
    setOffline(!res || res.status >= 500)
    if (res?.status === 404) { setState(null); return }
    if (!res?.ok) return
    const next = await res.json() as TvState
    if (mine < shown.current) return
    shown.current = mine
    if (next.game) adjustExpiryTimestampsForClockOffset(Object.assign(next.game, { serverNow: next.serverNow }))
    // O aviso pode ter trazido uma partida mais nova que a desta consulta.
    setState((now) => (isOlder(next.game, now?.game) ? { ...next, game: now!.game } : next))
  }, [])

  /** O aviso já traz a partida: entra na hora, sem consulta. */
  const onNews = useCallback((msg: { data?: { state?: GameWire } }) => {
    const game = msg.data?.state && structuredClone(msg.data.state)
    if (!game || game.id !== gameId.current) { refetch(); return }
    adjustExpiryTimestampsForClockOffset(game)
    setState((now) => (now?.game?.id === game.id && !isOlder(game, now.game) ? { ...now, game } : now))
  }, [refetch])

  useExpiryRefetch(state?.game, refetch)

  const active = !!state
  useEffect(() => {
    if (!active) return
    const first = setTimeout(refetch, 0)
    const id = setInterval(refetch, POLL_MS)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [active, refetch])

  return { state, setState, offline, refetch, onNews }
}

/** Com a TV aberta em duas abas, só uma toca som e avisa quando fecha. */
export function useOnlyTab(): boolean {
  const [leader, setLeader] = useState(false)
  useEffect(() => {
    if (!navigator.locks) {
      const t = setTimeout(() => setLeader(true), 0)
      return () => clearTimeout(t)
    }
    const abort = new AbortController()
    let release = () => {}
    navigator.locks.request('camaleao-tv', { signal: abort.signal }, () => {
      setLeader(true)
      return new Promise<void>((resolve) => { release = resolve })
    }).catch(() => { /* desmontou antes da vez */ })
    return () => { abort.abort(); release() }
  }, [])
  return leader
}

/** O navegador só deixa tocar som depois de um toque ou tecla nesta página. */
export function useSoundUnlocked(): [boolean, () => void] {
  const [unlocked, setUnlocked] = useState(false)
  const unlock = useCallback(() => setUnlocked(true), [])
  useEffect(() => {
    const t = setTimeout(() => { if (navigator.userActivation?.hasBeenActive) unlock() }, 0)
    // No clique, e não ao apertar: liberado antes, "Ligar o som" já teria virado o
    // botão de desligar, e o mesmo toque desligaria. Enter e espaço também clicam.
    const onKey = (e: KeyboardEvent) => { if (e.key !== 'Enter' && e.key !== ' ') unlock() }
    window.addEventListener('click', unlock)
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', onKey)
    }
  }, [unlock])
  return [unlocked, unlock]
}

/** Setas do controle remoto andam entre os botões; OK já é o clique. */
export function useRemoteArrows() {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (!step) return
      const buttons = [...document.querySelectorAll<HTMLElement>('.tv button:not(:disabled), .tv a')]
      if (!buttons.length) return
      e.preventDefault()
      const at = buttons.indexOf(document.activeElement as HTMLElement)
      buttons[at < 0 ? 0 : (at + step + buttons.length) % buttons.length].focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
