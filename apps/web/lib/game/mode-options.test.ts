// A sala devolve toda opção escolhida, e nunca o que já foi sorteado.
import { describe, expect, it, vi } from 'vitest'
const room = vi.hoisted(() => ({ config: {} as Record<string, unknown> }))
vi.mock('@/lib/db/prisma', () => ({ prisma: { room: { findUnique: async () => ({ id: 'r', code: 'ABCDEF', hostPlayerId: 'a', players: [], config: room.config }) } } }))
import { modeOptions } from './mode-options'
import { getRoomPublicState } from './rooms'

describe('opções no lobby', () => {
  it('toda opção dos modos volta pra quem recarrega a página', async () => {
    const chosen = Object.fromEntries(Object.keys(modeOptions).map((k) => [k, 'x']))
    room.config = { ...chosen, leilaoUsedIds: ['vulcao'], stopLetters: ['M'] }
    const { config } = (await getRoomPublicState('abcdef', 'b'))!
    expect(config).toEqual(chosen)
  })
})
