import { describe, it, expect, vi, afterEach } from 'vitest'
import { adjustExpiryTimestampsForClockOffset } from './clock-offset'

describe('adjustExpiryTimestampsForClockOffset', () => {
  afterEach(() => vi.useRealTimers())

  it('sem serverNow, não mexe em nada', () => {
    const data = { votingExpiresAt: 1000, turnExpiresAt: 2000 }
    adjustExpiryTimestampsForClockOffset(data)
    expect(data).toEqual({ votingExpiresAt: 1000, turnExpiresAt: 2000 })
  })

  it('relógio do aparelho atrasado (device time < server time): desloca os prazos pra trás, evitando "sobrar tempo" na tela quando o prazo real já venceu', () => {
    // Servidor está 20s "na frente" do relógio do aparelho.
    vi.useFakeTimers()
    vi.setSystemTime(0)
    const serverNow = 20_000
    const data = { serverNow, turnExpiresAt: 80_000 }

    adjustExpiryTimestampsForClockOffset(data)

    // Sem correção, o aparelho leria "faltam 80s" (80_000 - 0). Com a
    // correção, o aparelho deve calcular o mesmo "faltam 60s" que o servidor
    // calcularia (80_000 - 20_000) usando seu próprio Date.now() = 0.
    expect(data.turnExpiresAt).toBe(60_000)
  })

  it('relógio do aparelho adiantado (device time > server time): desloca os prazos pra frente', () => {
    vi.useFakeTimers()
    vi.setSystemTime(20_000)
    const serverNow = 0
    const data = { serverNow, votingExpiresAt: 30_000 }

    adjustExpiryTimestampsForClockOffset(data)

    expect(data.votingExpiresAt).toBe(50_000)
  })

  it('ignora campos que não são number (null/ausente)', () => {
    const data = { serverNow: 5000, votingExpiresAt: null, turnExpiresAt: undefined }
    adjustExpiryTimestampsForClockOffset(data)
    expect(data.votingExpiresAt).toBeNull()
    expect(data.turnExpiresAt).toBeUndefined()
  })
})
