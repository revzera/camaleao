import { getPublicGameState } from './engine'

/**
 * A partida como ela viaja: igual pra sala inteira, sem segredo de ninguém.
 * É a MESMA na consulta e no aviso do Ably, então o que não pode aparecer aqui
 * não pode aparecer em `getPublicGameState`.
 *
 * `asOf` é tirado ANTES da leitura: tudo que foi gravado até ali está dentro.
 * Entre duas, o celular fica com a de `asOf` maior e nunca volta no tempo.
 */
export async function getGameWire(gameId: string) {
  const asOf = Date.now()
  const state = await getPublicGameState(gameId)
  // `serverNow` deixa o aparelho descontar o erro do próprio relógio nos prazos.
  return state && { ...state, asOf, serverNow: Date.now() }
}
export type GameWire = NonNullable<Awaited<ReturnType<typeof getGameWire>>>
