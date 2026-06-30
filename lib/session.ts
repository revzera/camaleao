import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import type { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies'

const COOKIE_NAME = 'camelao-pid'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 dias

function secret(): string {
  return process.env.AUTH_SECRET ?? 'dev-secret-change-me'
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
