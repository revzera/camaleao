// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useGameAction } from './use-game-action'

afterEach(() => vi.unstubAllGlobals())

describe('useGameAction', () => {
  it('rede caída: devolve erro, mostra aviso e destrava o botão', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const { result } = renderHook(() => useGameAction())
    await act(async () => { expect((await result.current.run('/x')).ok).toBe(false) })
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toMatch(/internet/)
  })

  it('recusa do servidor: mostra o motivo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"error":"Não é a sua vez"}', { status: 400 })))
    const { result } = renderHook(() => useGameAction())
    await act(async () => { await result.current.run('/x', { text: 'oi' }) })
    expect(result.current.error).toBe('Não é a sua vez')
    expect(result.current.loading).toBe(false)
  })
})
