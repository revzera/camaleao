import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { getPlayerId } from '@/lib/session'
import { getRoomPublicState } from '@/lib/game/rooms'
import { getCurrentGame, getPublicGameState, getRoomStats } from '@/lib/game/engine'
import { GameScreen, JoinForm, LobbyRealtime } from '@/components/room-screens'

interface PageProps {
  params: Promise<{ code: string }>
}

export default async function RoomPage({ params }: PageProps) {
  const { code } = await params
  const roomCode = code.toUpperCase()

  const playerId = await getPlayerId()
  const room = await getRoomPublicState(roomCode, playerId)

  if (!room) notFound()

  const currentPlayer = playerId ? room.players.find((p) => p.id === playerId) : null

  if (!currentPlayer) {
    const takenColors = room.players.map((p) => p.color)
    return <JoinForm roomCode={roomCode} takenColors={takenColors} />
  }

  // URL de convite do lobby (durante a partida ninguém novo entra)
  const reqHeaders = await headers()
  const host = reqHeaders.get('host') ?? 'localhost:8000'
  const proto = host.includes('localhost') ? 'http' : 'https'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? `${proto}://${host}`
  const inviteUrl = `${appUrl}/room/${roomCode}`

  // ── Em jogo ──
  if (room.status === 'IN_GAME') {
    const current = await getCurrentGame(room.id)
    if (current) {
      const gameState = await getPublicGameState(current.id)
      if (gameState) {
        return (
          <GameScreen
            key={current.id}
            roomCode={roomCode}
            gameId={current.id}
            initialState={gameState}
            currentPlayerId={currentPlayer.id}
            isHost={currentPlayer.isHost}
            sessionMode={room.sessionMode as 'local' | 'online'}
          />
        )
      }
    }
  }

  // ── Lobby ──

  return (
    <LobbyRealtime
      roomCode={roomCode}
      initialPlayers={room.players}
      initialStats={await getRoomStats(room.id)}
      currentPlayerId={currentPlayer.id}
      currentNick={currentPlayer.nick}
      isHost={currentPlayer.isHost}
      inviteUrl={inviteUrl}
      initialSessionMode={room.sessionMode as 'local' | 'online'}
      initialModeId={room.modeId}
      initialConfig={room.config as Record<string, unknown> | null}
      initialTv={room.tv}
    />
  )
}
