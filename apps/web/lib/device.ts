import { randomUUID } from 'crypto'
import type { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies'
import { signValue, verifyValue } from './session'

export const DEVICE_COOKIE_NAME = 'camelao-did'
const MAX_AGE = 60 * 60 * 24 * 365 // 1 ano, renovado a cada uso
// Entra na assinatura, pra um token de sessão nunca valer como aparelho (nem o contrário).
const PURPOSE = 'device:'

/**
 * Id aleatório deste aparelho, só pra não repetir conteúdo já visto. Não é
 * login e não identifica ninguém: sem nome, e-mail ou dado do aparelho.
 * Cria se faltar (ou se foi adulterado) e renova a validade.
 */
export function touchDeviceId(store: ReadonlyRequestCookies): string {
  const raw = store.get(DEVICE_COOKIE_NAME)?.value
  const id = (raw && verifyValue(raw, PURPOSE)) || randomUUID()
  store.set(DEVICE_COOKIE_NAME, signValue(id, PURPOSE), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: MAX_AGE,
    path: '/',
  })
  return id
}
