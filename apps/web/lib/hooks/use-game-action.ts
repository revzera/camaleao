import { useCallback, useState } from 'react'

const TIMEOUT_MS = 12_000
const OFFLINE_MESSAGE = 'Não enviou. Confira a internet e tente de novo.'

export type ActionResult = { ok: true; data: Record<string, unknown> } | { ok: false; error: string }

/**
 * Envia uma ação e SEMPRE devolve um resultado: rede caída, demora e recusa do
 * servidor viram `{ ok: false, error }`, nunca uma exceção. Quem chama decide o
 * que limpar, e só limpa quando deu certo.
 */
export async function postAction(url: string, body?: unknown): Promise<ActionResult> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const data = ((await res.json().catch(() => null)) ?? {}) as Record<string, unknown>
    if (res.ok) return { ok: true, data }
    return { ok: false, error: typeof data.error === 'string' ? data.error : 'Não deu certo. Tente de novo.' }
  } catch {
    return { ok: false, error: OFFLINE_MESSAGE }
  }
}

/** Ação com estado de tela: `loading` sempre volta a false, `error` é mostrado. */
export function useGameAction() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async (url: string, body?: unknown): Promise<ActionResult> => {
    setLoading(true)
    setError(null)
    const result = await postAction(url, body)
    if (!result.ok) setError(result.error)
    setLoading(false)
    return result
  }, [])

  const clearError = useCallback(() => setError(null), [])
  return { loading, error, clearError, run }
}
