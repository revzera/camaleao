/** null = a sala não é de TV; 'off' = a TV sumiu e os celulares seguem sozinhos. */
export type TvStatus = 'on' | 'off' | null

/** A TV consulta o servidor a cada 4s. Sem notícia por este tempo, ela caiu. */
export const TV_ALIVE_MS = 12_000

export function tvStatus(config: unknown, now = Date.now()): TvStatus {
  const { tv, tvSeenAt } = (config ?? {}) as { tv?: unknown; tvSeenAt?: unknown }
  if (tv !== true) return null
  return typeof tvSeenAt === 'number' && now - tvSeenAt < TV_ALIVE_MS ? 'on' : 'off'
}
