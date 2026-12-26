// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, renderHook } from '@testing-library/react'
import { createChangeCheck, createRefresher, useLiveRefresh } from './use-live-refresh'

afterEach(() => { cleanup(); vi.useRealTimers() })
const flush = () => new Promise((r) => setTimeout(r, 0))

describe('uma consulta por vez', () => {
  it('20 avisos seguidos viram duas consultas, nunca duas ao mesmo tempo', async () => {
    let open = 0, most = 0, calls = 0
    const gates: (() => void)[] = []
    const refresh = createRefresher(async () => {
      calls++; most = Math.max(most, ++open)
      await new Promise<void>((r) => gates.push(r))
      open--
    })
    const all = Array.from({ length: 20 }, refresh)
    gates.shift()!(); await flush()
    gates.shift()!(); await Promise.all(all)
    expect([calls, most]).toEqual([2, 1])
  })

  it('quem pede no meio espera a consulta feita depois do pedido', async () => {
    let server = 'antes'
    const seen: string[] = []
    const gates: (() => void)[] = []
    const refresh = createRefresher(async () => {
      const value = server
      await new Promise<void>((r) => gates.push(r))
      seen.push(value)
    })
    refresh()
    server = 'depois'
    const mine = refresh()
    gates.shift()!(); await flush(); gates.shift()!()
    await mine
    expect(seen).toEqual(['antes', 'depois'])
  })

  it('erro ou pedido pendurado não trava os próximos', async () => {
    let calls = 0
    const refresh = createRefresher((signal) => {
      if (++calls === 1) return Promise.reject(new Error('caiu'))
      if (calls === 2) return new Promise((_, no) => signal.addEventListener('abort', () => no(new Error('demorou'))))
      return Promise.resolve()
    }, 10)
    await refresh(); await refresh(); await refresh()
    expect(calls).toBe(3)
  })
})

describe('quando consultar', () => {
  const hidden = (value: boolean) => Object.defineProperty(document, 'hidden', { value, configurable: true })

  it('não consulta com a tela apagada e consulta na hora em que ela volta', async () => {
    vi.useFakeTimers()
    const work = vi.fn(async () => {})
    renderHook(() => useLiveRefresh(work, { everyMs: 6000 }))
    await vi.advanceTimersByTimeAsync(6000)
    expect(work).toHaveBeenCalledTimes(1)
    hidden(true)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(work).toHaveBeenCalledTimes(1)
    hidden(false)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(work).toHaveBeenCalledTimes(2)
  })
})

it('só o relógio do servidor mudou: nada de novo', () => {
  const changed = createChangeCheck()
  expect(changed('{"phase":"voting","serverNow":1}')).toBe(true)
  expect(changed('{"phase":"voting","serverNow":2}')).toBe(false)
  expect(changed('{"phase":"reveal","serverNow":3}')).toBe(true)
})
