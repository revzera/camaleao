import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { getPlayerId } from '@/lib/session'
import { getRoomPublicState } from '@/lib/game/rooms'
import { getActiveGame, getPublicGameState } from '@/lib/game/engine'
import { JoinForm } from '@/components/lobby/join-form'
import { LobbyRealtime } from '@/components/lobby/lobby-realtime'
import { GameScreen } from '@/components/game/game-screen'

interface PageProps {
  params: Promise<{ code: string }>
}

export default async function RoomPage({ params }: PageProps) {
  const { code } = await params
  const roomCode = code.toUpperCase()

  const [room, playerId] = await Promise.all([
    getRoomPublicState(roomCode),
    getPlayerId(),
  ])

  if (!room) notFound()

  const currentPlayer = playerId ? room.players.find((p) => p.id === playerId) : null

  if (!currentPlayer) {
    const takenColors = room.players.map((p) => p.color)
    return <JoinForm roomCode={roomCode} takenColors={takenColors} />
  }

  // URL de convite — usada tanto no lobby quanto no GameScreen
  const reqHeaders = await headers()
  const host = reqHeaders.get('host') ?? 'localhost:8000'
  const proto = host.includes('localhost') ? 'http' : 'https'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? `${proto}://${host}`
  const inviteUrl = `${appUrl}/room/${roomCode}`

  // ── Em jogo ──
  if (room.status === 'IN_GAME') {
    const activeGame = await getActiveGame(room.id)
    if (activeGame) {
      const gameState = await getPublicGameState(activeGame.id)
      if (gameState) {
        return (
          <GameScreen
            roomCode={roomCode}
            gameId={activeGame.id}
            initialState={gameState}
            currentPlayerId={currentPlayer.id}
            isHost={currentPlayer.isHost}
            inviteUrl={inviteUrl}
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
      initialStats={room.stats}
      currentPlayerId={currentPlayer.id}
      currentNick={currentPlayer.nick}
      isHost={currentPlayer.isHost}
      inviteUrl={inviteUrl}
      initialSessionMode={room.sessionMode as 'local' | 'online'}
      initialModeId={room.modeId}
      initialConfig={room.config as Record<string, unknown> | null}
    />
  )
}
