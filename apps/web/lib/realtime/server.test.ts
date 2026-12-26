import { beforeEach, expect, it, vi } from 'vitest'

const { publish, getGameWire } = vi.hoisted(() => ({ publish: vi.fn(), getGameWire: vi.fn() }))
vi.mock('ably', () => ({ default: { Rest: class { channels = { get: () => ({ publish, presence: {} }) } } } }))
vi.mock('@/lib/game/wire', () => ({ getGameWire }))

import { getRoomChannel } from './server'

const state = { id: 'g1', phase: 'voting', asOf: 1 }
beforeEach(() => {
  vi.stubEnv('ABLY_API_KEY', 'fake.fake:fake')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  publish.mockReset().mockResolvedValue(undefined)
  getGameWire.mockReset().mockResolvedValue(state)
})
const send = (event: string, data: unknown) => getRoomChannel('ABC123').publish(event, data)

it('o aviso da partida leva a novidade junto', async () => {
  await send('vote:cast', { gameId: 'g1' })
  expect(publish.mock.calls).toEqual([['vote:cast', { gameId: 'g1', state }]])
})

it('aviso sem partida, começo e volta pro lobby vão sozinhos', async () => {
  await send('player:joined', { playerId: 'p1' })
  await send('game:started', { gameId: 'g1' })
  await send('game:reset-to-lobby', { gameId: 'g1' })
  expect(getGameWire).not.toHaveBeenCalled()
  expect(publish.mock.calls.every(([, data]) => !('state' in data))).toBe(true)
})

it('partida grande demais, ou que não deu pra ler: vai só o aviso', async () => {
  getGameWire.mockResolvedValueOnce({ ...state, text: 'x'.repeat(50_000) }).mockRejectedValueOnce(new Error('banco fora'))
  await send('vote:cast', { gameId: 'g1' })
  await send('vote:cast', { gameId: 'g1' })
  expect(publish.mock.calls).toEqual([['vote:cast', { gameId: 'g1' }], ['vote:cast', { gameId: 'g1' }]])
})

it('se o Ably recusar com a partida, tenta só o aviso, e nunca derruba a jogada', async () => {
  publish.mockRejectedValue(new Error('grande'))
  await expect(send('vote:cast', { gameId: 'g1' })).resolves.toBeUndefined()
  expect(publish).toHaveBeenLastCalledWith('vote:cast', { gameId: 'g1' })
})
