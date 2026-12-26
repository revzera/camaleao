'use client'

// Variante modular (tree-shakable) do SDK do Ably: em vez de `import Ably from
// 'ably'` (que arrasta o SDK inteiro — ~335KB, o maior chunk do app, incluindo
// codec MsgPack, fallback XHR e tudo mais que não usamos), monta um cliente só
// com o que o Camaleão precisa: WebSocket + FetchRequest (auth via token) +
// presença. MsgPack fica de fora de propósito — nossos payloads são pequenos e
// JSON basta, o codec binário não compensa o peso. Rest já entra implícito.
// Ver auditoria de performance (achado P1 de bundle).
import { BaseRealtime, WebSocketTransport, FetchRequest, RealtimePresence } from 'ably/modular'
import type { RealtimeClient, Message, PresenceMessage, ConnectionStateChange } from 'ably'
import { useEffect, useLayoutEffect, useRef } from 'react'

let _client: RealtimeClient | null = null
let _channelName: string | null = null

/** Encerra a conexão. Chamar ao sair da sala: o token vale só para aquela sala
 *  e aquele jogador, então a próxima sala precisa de uma conexão nova. */
export function resetRealtime() {
  _client?.close()
  _client = null
  _channelName = null
}

const PLAYER_AUTH = '/api/ably/token'

function getClient(channelName: string, authUrl = PLAYER_AUTH): RealtimeClient {
  if (_client && _channelName !== channelName) resetRealtime()
  _channelName = channelName
  if (!_client) {
    _client = new BaseRealtime({
      authUrl,
      plugins: { WebSocketTransport, FetchRequest, RealtimePresence },
    })
  }
  return _client
}

/** Subscreve a um evento de um canal Ably. Limpa a subscrição ao desmontar. */
export function useAblyEvent(
  channelName: string,
  eventName: string,
  handler: (msg: Message) => void,
) {
  const handlerRef = useRef(handler)
  useLayoutEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    const channel = getClient(channelName).channels.get(channelName)
    const stable = (msg: Message) => handlerRef.current(msg)
    channel.subscribe(eventName, stable)
    return () => {
      channel.unsubscribe(eventName, stable)
    }
  }, [channelName, eventName])
}

/** A TV ouve tudo que acontece na sala, com o token dela. */
export function useTvChannel(channelName: string, onChange: (msg: Message) => void) {
  const changeRef = useRef(onChange)
  useLayoutEffect(() => {
    changeRef.current = onChange
  })

  useEffect(() => {
    const channel = getClient(channelName, '/api/tv/token').channels.get(channelName)
    const stable = (msg: Message) => changeRef.current(msg)
    channel.subscribe(stable)
    return () => {
      channel.unsubscribe(stable)
      resetRealtime()
    }
  }, [channelName])
}

/**
 * Sincroniza presença com o banco:
 * — Quando outro membro sai → marca desconectado no DB
 * — Quando outro membro entra (reconexão) → marca conectado no DB
 * — Quando a própria conexão Ably recupera após queda → remarca self como
 *   conectado no DB e dispara onReconnect para o componente buscar estado fresco.
 */
export function useAblyPresenceSync(
  channelName: string,
  roomCode: string,
  myPlayerId: string,
  myNick: string,
  disabled = false,
  onReconnect?: () => void,
) {
  const reconnectRef = useRef(onReconnect)
  useLayoutEffect(() => {
    reconnectRef.current = onReconnect
  })

  useEffect(() => {
    if (disabled) return

    const client = getClient(channelName)
    const channel = client.channels.get(channelName)
    channel.presence.enter({ playerId: myPlayerId, nick: myNick })

    function postPresence(playerId: string, connected: boolean): Promise<void> {
      return fetch(`/api/rooms/${roomCode}/presence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, connected }),
      }).then((res) => {
        if (!res.ok) throw new Error(`status ${res.status}`)
      })
    }

    // Best-effort mirror do Postgres (a verdade é a presença Ably) — mas uma
    // falha silenciosa aqui faz o roster divergir sem deixar rastro. Uma
    // retentativa imediata cobre blips passageiros de rede; se as duas
    // falharem, loga pra ao menos aparecer nos logs do navegador/servidor.
    function markPresence(playerId: string, connected: boolean) {
      postPresence(playerId, connected).catch(() =>
        postPresence(playerId, connected).catch((err) => {
          console.error('[presence] falha ao sincronizar presença após retry', {
            roomCode, playerId, connected, err,
          })
        }),
      )
    }

    const onEnter = (member: PresenceMessage) => {
      const d = member.data as { playerId?: string } | null
      if (!d?.playerId || d.playerId === myPlayerId) return
      markPresence(d.playerId, true)
    }

    const onLeave = (member: PresenceMessage) => {
      const d = member.data as { playerId?: string } | null
      if (!d?.playerId || d.playerId === myPlayerId) return
      const leftId = d.playerId
      // Confirma que o jogador realmente não está mais presente antes de marcar
      // desconectado. A conexão Ably é um singleton que sobrevive à navegação SPA,
      // então uma transição (ex.: lobby→jogo) pode gerar um leave seguido de um
      // re-enter do MESMO membro. Sem essa verificação, marcaríamos um host online
      // como "desconectado". (ver [[project-design-system]] — presença ≠ verdade do roster)
      channel.presence
        .get()
        .then((members) => {
          const stillHere = members.some(
            (m) => (m.data as { playerId?: string } | null)?.playerId === leftId,
          )
          if (!stillHere) markPresence(leftId, false)
        })
        .catch(() => markPresence(leftId, false))
    }

    // Rastreia se a conexão já tinha caído para evitar disparar no connected inicial
    let hadDisconnect = false

    const onConnectionChange = (change: ConnectionStateChange) => {
      if (change.current === 'disconnected' || change.current === 'suspended') {
        hadDisconnect = true
      }
      if (change.current === 'connected' && hadDisconnect) {
        hadDisconnect = false
        // Ably re-entra na presença automaticamente; só sincroniza o DB e refaz o estado
        markPresence(myPlayerId, true)
        reconnectRef.current?.()
      }
    }

    channel.presence.subscribe('enter', onEnter)
    channel.presence.subscribe('leave', onLeave)
    client.connection.on(onConnectionChange)

    return () => {
      channel.presence.unsubscribe('enter', onEnter)
      channel.presence.unsubscribe('leave', onLeave)
      client.connection.off(onConnectionChange)
      // NÃO sair da presença aqui. A conexão é um singleton que persiste na
      // navegação SPA — desmontar o componente (lobby→jogo, re-render) não é uma
      // desconexão real. Sair aqui gera falsos "player:left" (o bug do "Host
      // desconectado"). Desconexões reais (aba fechada, rede caiu) são detectadas
      // pelo Ably, que emite o leave automaticamente para os membros restantes.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelName, roomCode, myPlayerId, myNick, disabled])
}
