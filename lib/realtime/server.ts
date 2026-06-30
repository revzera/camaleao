import Ably from 'ably'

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
  return getAblyServer().channels.get(`room:${roomCode}`)
}

export type AblyEventName =
  | 'player:joined'
  | 'player:left'
  | 'lobby:config-updated'
  | 'game:started'
  | 'phase:changed'
  | 'turn:changed'
  | 'vote:opened'
  | 'vote:cast'
  | 'game:revealed'
  | 'game:reset-to-lobby'
