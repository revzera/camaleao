import { describe, it, expect, vi } from 'vitest'

vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))

import type { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies'
import { touchDeviceId, DEVICE_COOKIE_NAME } from './device'
import { issuePlayerToken, verifyValue } from './session'

function jar(value?: string) {
  const set = vi.fn()
  const store = { get: (n: string) => (n === DEVICE_COOKIE_NAME && value ? { name: n, value } : undefined), set }
  return { set, id: touchDeviceId(store as unknown as ReadonlyRequestCookies) }
}

describe('identificador do aparelho', () => {
  it('cria um id aleatório num cookie httpOnly de 1 ano', () => {
    const { id, set } = jar()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    const [name, value, options] = set.mock.calls[0]
    expect(name).toBe('camelao-did')
    expect(value.startsWith(`${id}.`)).toBe(true)
    expect(options).toMatchObject({ httpOnly: true, sameSite: 'lax', maxAge: 31_536_000, path: '/' })
    expect(jar().id).not.toBe(id)
  })

  it('reconhece o mesmo aparelho e renova a validade', () => {
    const first = jar()
    const again = jar(first.set.mock.calls[0][1])
    expect(again.id).toBe(first.id)
    expect(again.set).toHaveBeenCalledTimes(1)
  })

  it('valor adulterado vira aparelho novo, sem erro', () => {
    const value = jar().set.mock.calls[0][1] as string
    const forged = `outro-aparelho.${value.split('.')[1]}`
    expect(jar(forged).id).not.toBe('outro-aparelho')
    expect(jar('lixo').id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('token de sessão não vale como aparelho, nem o contrário', () => {
    expect(jar(issuePlayerToken('p1')).id).not.toBe('p1')
    expect(verifyValue(jar().set.mock.calls[0][1])).toBeNull()
  })
})
