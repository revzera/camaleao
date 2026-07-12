import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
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

function sign(playerId: string): string {
  const sig = createHmac('sha256', secret()).update(playerId).digest('hex')
  return `${playerId}.${sig}`
}

function verify(value: string): string | null {
  const dotIdx = value.lastIndexOf('.')
  if (dotIdx === -1) return null
  const playerId = value.slice(0, dotIdx)
  const sig = value.slice(dotIdx + 1)
  const expected = createHmac('sha256', secret()).update(playerId).digest()
  const actual = Buffer.from(sig, 'hex')
  if (expected.length !== actual.length) return null
  if (!timingSafeEqual(expected, actual)) return null
  return playerId
}

/** Lê o playerId da cookie de sessão. Só funciona em Server Components e Route Handlers. */
export async function getPlayerId(): Promise<string | null> {
  const store = await cookies()
  const value = store.get(COOKIE_NAME)?.value
  if (!value) return null
  return verify(value)
}

/** Define a cookie de sessão. Só funciona em Route Handlers e Server Actions. */
export function setPlayerIdCookie(
  cookieStore: ReadonlyRequestCookies,
  playerId: string,
): void {
  cookieStore.set(COOKIE_NAME, sign(playerId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
}
