import Ably from 'ably'
import { after } from 'next/server'
import { getGameWire } from '@/lib/game/wire'

/** Acima disso o Ably pode recusar: vai só o aviso, e cada celular consulta. */
const MAX_STATE_CHARS = 45_000
/** Nestes a tela inteira muda: a página busca tudo de novo. */
const WITHOUT_STATE = new Set(['game:started', 'game:reset-to-lobby'])

// Singleton do cliente Ably no servidor — usa a API key (nunca no cliente)
let serverClient: Ably.Rest | null = null

export function getAblyServer(): Ably.Rest {
  if (!serverClient) {
    const key = process.env.ABLY_API_KEY
    if (!key) throw new Error('ABLY_API_KEY não configurada')
    serverClient = new Ably.Rest({ key })
  }
  return serverClient
}

async function loadState(data: unknown) {
  const gameId = (data as { gameId?: unknown } | null)?.gameId
  if (typeof gameId !== 'string') return null
  const state = await getGameWire(gameId).catch(() => null)
  return state && JSON.stringify(state).length <= MAX_STATE_CHARS ? state : null
}

export function getRoomChannel(roomCode: string) {
  const channel = getAblyServer().channels.get(`room:${roomCode}`)
  return {
    presence: channel.presence,
    /** O aviso sai depois da resposta: quem jogou não espera o Ably. Se ele se
     *  perder, os celulares descobrem na próxima consulta. */
    async publish(event: string, data: unknown) {
      const send = async () => {
        // A novidade vai junto: ninguém precisa perguntar o que mudou.
        const state = WITHOUT_STATE.has(event) ? null : await loadState(data)
        if (state) {
          try { return await channel.publish(event, { ...(data as object), state }) } catch { /* tenta só o aviso */ }
        }
        await channel.publish(event, data).catch((err: unknown) => {
          console.error('[realtime] aviso não saiu', { event, reason: err instanceof Error ? err.message : 'desconhecido' })
        })
      }
      try { after(send) } catch { await send() } // fora de uma requisição (testes, scripts)
    },
  }
}

/**
 * Verifica presença real no Ably (fonte de verdade — cada token é escopado
 * com `clientId: playerId`, então um jogador não consegue entrar na
 * presença como outro). Diferente do campo `Player.connected` no Postgres,
 * que é só um espelho best-effort que QUALQUER jogador da sala pode setar
 * pra QUALQUER outro via POST /api/rooms/[code]/presence (ver o comentário
 * lá) — nunca use `connected` sozinho pra decidir uma ação sensível como
 * transferência de host.
 *
 * Retorna `null` (não `false`) se o Ably não estiver acessível, pra quem
 * chama decidir o fallback explicitamente em vez de interpretar erro como
 * "ausente".
 */
export async function isPresentInAbly(roomCode: string, playerId: string): Promise<boolean | null> {
  try {
    const result = await getRoomChannel(roomCode).presence.get({ clientId: playerId })
    return result.items.length > 0
  } catch {
    return null
  }
}
