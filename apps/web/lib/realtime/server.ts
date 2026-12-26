import Ably from 'ably'
import { after } from 'next/server'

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

export function getRoomChannel(roomCode: string) {
  const channel = getAblyServer().channels.get(`room:${roomCode}`)
  return {
    presence: channel.presence,
    /** O aviso sai depois da resposta: quem jogou não espera o Ably. Se ele se
     *  perder, os celulares descobrem na próxima consulta. */
    async publish(event: string, data: unknown) {
      const send = () => channel.publish(event, data).catch((err: unknown) => {
        console.error('[realtime] aviso não saiu', { event, reason: err instanceof Error ? err.message : 'desconhecido' })
      })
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
