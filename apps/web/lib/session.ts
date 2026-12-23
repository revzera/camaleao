import { createHmac, timingSafeEqual } from 'crypto'
import { cookies, headers } from 'next/headers'
import type { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies'

export const SESSION_COOKIE_NAME = 'camelao-pid'
const COOKIE_NAME = SESSION_COOKIE_NAME
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 dias

function secret(): string {
  const value = process.env.AUTH_SECRET
  if (value) return value
  // Fallback só é aceitável fora de produção. Em produção, uma AUTH_SECRET
  // ausente faria toda cookie de sessão ser assinada com uma string pública
  // e conhecida (visível neste arquivo) — qualquer um poderia forjar a
  // sessão de qualquer jogador, incluindo o host (start/reset/kick).
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET não configurada em produção — recusando assinar cookie de sessão')
  }
  return 'dev-secret-change-me'
}

/** `purpose` separa os usos: um valor assinado pra uma coisa não vale pra outra. */
export function signValue(value: string, purpose = ''): string {
  const sig = createHmac('sha256', secret()).update(purpose + value).digest('hex')
  return `${value}.${sig}`
}

export function verifyValue(signed: string, purpose = ''): string | null {
  const dotIdx = signed.lastIndexOf('.')
  if (dotIdx === -1) return null
  const value = signed.slice(0, dotIdx)
  const expected = createHmac('sha256', secret()).update(purpose + value).digest()
  const actual = Buffer.from(signed.slice(dotIdx + 1), 'hex')
  if (expected.length !== actual.length) return null
  if (!timingSafeEqual(expected, actual)) return null
  return value
}

/**
 * Lê o playerId da sessão. Só funciona em Server Components e Route Handlers.
 * Web usa a cookie (httpOnly, como sempre); apps nativos (iOS/Android) não
 * têm cookie jar automático, então mandam o MESMO valor assinado (o formato
 * `playerId.hmac` já é um token auto-contido, sem lookup no servidor) via
 * `Authorization: Bearer <token>` — ver packages/api-contract. A cookie tem
 * prioridade quando as duas existem (não deveria acontecer na prática).
 */
export async function getPlayerId(): Promise<string | null> {
  const store = await cookies()
  const cookieValue = store.get(COOKIE_NAME)?.value
  if (cookieValue) return verifyValue(cookieValue)

  const headerStore = await headers()
  const auth = headerStore.get('authorization')
  const bearer = auth?.startsWith('Bearer ') ? auth.slice('Bearer '.length) : null
  if (!bearer) return null
  return verifyValue(bearer)
}

/** Mesmo token assinado da cookie de sessão, pra clientes nativos guardarem
 *  localmente (Keychain/EncryptedSharedPreferences) e mandarem como Bearer
 *  token. Gerado a partir do MESMO playerId — sempre em sincronia com a
 *  cookie que a rota também seta pra clientes web. */
export function issuePlayerToken(playerId: string): string {
  return signValue(playerId)
}

/** Define a cookie de sessão. Só funciona em Route Handlers e Server Actions. */
export function setPlayerIdCookie(
  cookieStore: ReadonlyRequestCookies,
  playerId: string,
): void {
  cookieStore.set(COOKIE_NAME, signValue(playerId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
}
