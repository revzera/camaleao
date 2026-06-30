'use client'

import Ably from 'ably'
import { useEffect, useLayoutEffect, useRef } from 'react'

let _client: Ably.Realtime | null = null

function getClient(): Ably.Realtime {
  if (!_client) {
    _client = new Ably.Realtime({ authUrl: '/api/ably/token' })
  }
  return _client
}

export function getAblyClient(): Ably.Realtime {
  return getClient()
}

/** Subscreve a um evento de um canal Ably. Limpa a subscrição ao desmontar. */
export function useAblyEvent(
  channelName: string,
  eventName: string,
  handler: (msg: Ably.Message) => void,
) {
  const handlerRef = useRef(handler)
  useLayoutEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    const channel = getClient().channels.get(channelName)
    const stable = (msg: Ably.Message) => handlerRef.current(msg)
    channel.subscribe(eventName, stable)
    return () => {
      channel.unsubscribe(eventName, stable)
    }
  }, [channelName, eventName])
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

    const client = getClient()
    const channel = client.channels.get(channelName)
    channel.presence.enter({ playerId: myPlayerId, nick: myNick })

    function markPresence(playerId: string, connected: boolean) {
      fetch(`/api/rooms/${roomCode}/presence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, connected }),
      }).catch(() => null)
    }

    const onEnter = (member: Ably.PresenceMessage) => {
      const d = member.data as { playerId?: string } | null
      if (!d?.playerId || d.playerId === myPlayerId) return
      markPresence(d.playerId, true)
    }

    const onLeave = (member: Ably.PresenceMessage) => {
      const d = member.data as { playerId?: string } | null
      if (!d?.playerId || d.playerId === myPlayerId) return
      markPresence(d.playerId, false)
    }

    // Rastreia se a conexão já tinha caído para evitar disparar no connected inicial
    let hadDisconnect = false

    const onConnectionChange = (change: Ably.ConnectionStateChange) => {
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
      channel.presence.leave()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelName, roomCode, myPlayerId, myNick, disabled])
}
