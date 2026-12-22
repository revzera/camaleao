/**
 * Corrige votingExpiresAt/turnExpiresAt vindos do poll pro relógio LOCAL do
 * aparelho, mutando `data` in-place. Quem decide quando um prazo vence é
 * sempre o servidor (resolveExpiredTimers no engine) — mas a barra/anel de
 * contagem regressiva é puramente visual e calcula "quanto falta" com
 * `Date.now()` do próprio dispositivo. Se o relógio do celular estiver
 * atrasado, a UI mostra tempo sobrando mesmo depois do prazo real já ter
 * vencido no servidor (bug visto em produção no timer do top10-duvido).
 * `serverNow` (ver /api/games/[id]/route.ts) deixa medir esse desvio e
 * deslocar os timestamps uma vez só aqui — todo componente que consome
 * turnExpiresAt/votingExpiresAt já fica correto sem saber que isso existe.
 */
export function adjustExpiryTimestampsForClockOffset(data: {
  serverNow?: unknown
  votingExpiresAt?: unknown
  turnExpiresAt?: unknown
  guessExpiresAt?: unknown
}): void {
  if (typeof data.serverNow !== 'number') return
  const clockOffset = data.serverNow - Date.now()
  if (typeof data.votingExpiresAt === 'number') data.votingExpiresAt -= clockOffset
  if (typeof data.turnExpiresAt === 'number') data.turnExpiresAt -= clockOffset
  if (typeof data.guessExpiresAt === 'number') data.guessExpiresAt -= clockOffset
}
