import { NextRequest, NextResponse } from 'next/server'

// Rate limit em memória, por instância serverless. Não é um limite
// distribuído de verdade (cada instância da Vercel tem seu próprio mapa, e
// uma função pode reiniciar a qualquer momento) — mas ainda barra o caso
// comum de um script simples martelando uma rota repetidamente contra a
// mesma instância "quente". Se o projeto crescer a ponto de precisar de um
// limite real e consistente entre instâncias, trocar por Upstash/Redis
// (`@upstash/ratelimit`) sem mudar a assinatura de `rateLimit()`.
const buckets = new Map<string, { count: number; resetAt: number }>()

// Evita vazamento de memória: descarta buckets expirados periodicamente em
// vez de deixar o Map crescer pra sempre num processo de longa duração.
const SWEEP_INTERVAL_MS = 60_000
let lastSweep = Date.now()
function sweep(now: number) {
  if (now - lastSweep < SWEEP_INTERVAL_MS) return
  lastSweep = now
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

function clientIp(req: NextRequest): string {
  // Vercel/proxies padrão preenchem x-forwarded-for; sem isso (dev local),
  // cai num bucket único — aceitável, já que rate limit local não importa.
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return req.headers.get('x-real-ip') ?? 'unknown'
}

/**
 * Retorna `null` se a requisição está dentro do limite (e já registra a
 * tentativa), ou uma NextResponse 429 pronta pra retornar se estourou.
 *
 * Por padrão o bucket é por IP. Para rotas autenticadas onde vários
 * jogadores legítimos podem compartilhar IP (mesma rede/evento), passe
 * `identity` (ex: o `playerId` da sessão) pra limitar por jogador em vez
 * de por IP.
 */
export function rateLimit(
  req: NextRequest,
  routeName: string,
  { limit, windowMs, identity }: { limit: number; windowMs: number; identity?: string },
): NextResponse | null {
  const now = Date.now()
  sweep(now)

  const key = `${routeName}:${identity ?? clientIp(req)}`
  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return null
  }

  if (bucket.count >= limit) {
    const retryAfterSec = Math.ceil((bucket.resetAt - now) / 1000)
    return NextResponse.json(
      { error: 'Muitas tentativas, tente de novo em instantes' },
      { status: 429, headers: { 'Retry-After': String(retryAfterSec) } },
    )
  }

  bucket.count++
  return null
}
