// Helpers pra testar rotas do App Router (app/api/**) chamando o handler
// exportado (POST/GET) direto, sem subir servidor. `cookies()`/`headers()`
// do 'next/headers' só funcionam dentro de uma requisição HTTP real — por
// isso todo arquivo de teste de rota precisa mockar o módulo:
//
//   vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: vi.fn() }))
//
// no topo do arquivo (hoisted pelo Vitest), e então chamar `setSessionPlayer`
// daqui pra simular estar logado como um playerId (ou null = anônimo).
// `headers()` também precisa de mock porque getPlayerId() (lib/session.ts)
// cai pra ler o header Authorization (Bearer token, usado pelos clientes
// nativos) quando não há cookie — ver packages/api-contract.
import { vi } from 'vitest'
import { createHmac } from 'crypto'
import { cookies, headers } from 'next/headers'
import { NextRequest } from 'next/server'

const COOKIE_NAME = 'camelao-pid'

// Mesma assinatura HMAC de lib/session.ts — duplicado de propósito (não
// importa nada de lib/session.ts) pra este teste continuar validando o
// contrato real do cookie, não um atalho que ignora a verificação.
function sign(playerId: string): string {
  const secret = process.env.AUTH_SECRET ?? 'dev-secret-change-me'
  return `${playerId}.${createHmac('sha256', secret).update(playerId).digest('hex')}`
}

export function setSessionPlayer(playerId: string | null) {
  const store = {
    get: (name: string) => (name === COOKIE_NAME && playerId ? { name, value: sign(playerId) } : undefined),
    set: vi.fn(),
    delete: vi.fn(),
  }
  vi.mocked(cookies).mockResolvedValue(store as unknown as Awaited<ReturnType<typeof cookies>>)
  // Sem Authorization header nos testes de cookie — getPlayerId() só cai
  // pra headers() quando não acha cookie, e esse caminho é testado à parte.
  vi.mocked(headers).mockResolvedValue(
    { get: () => null } as unknown as Awaited<ReturnType<typeof headers>>,
  )
  return store
}

export function jsonRequest(url: string, body?: unknown, method = 'POST'): NextRequest {
  return new NextRequest(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
}
