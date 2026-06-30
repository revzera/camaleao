import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { getPlayerId } from '@/lib/session'
import { getRoomPublicState } from '@/lib/game/rooms'
import { getActiveGame, getPublicGameState } from '@/lib/game/engine'
import { JoinForm } from '@/components/lobby/join-form'
import { LobbyRealtime } from '@/components/lobby/lobby-realtime'
import { CopyButton } from '@/components/lobby/copy-button'
import { GameScreen } from '@/components/game/game-screen'
import { GameHeader } from '@/components/ui/game-header'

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
          />
        )
      }
    }
  }

  // ── Lobby ──

  return (
    <main
      style={{
        minHeight: '100dvh',
        background: 'var(--color-paper)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <GameHeader
        eyebrow="Sala"
        title={roomCode}
        color="var(--color-marigold)"
        action={<CopyButton value={inviteUrl} label="Copiar link" />}
      />

      <div
        style={{
          flex: 1,
          padding: '20px var(--spacing-gutter)',
          maxWidth: 440,
          width: '100%',
          margin: '0 auto',
        }}
      >
        <LobbyRealtime
          roomCode={roomCode}
          initialPlayers={room.players}
          currentPlayerId={currentPlayer.id}
          currentNick={currentPlayer.nick}
          isHost={currentPlayer.isHost}
        />
      </div>
    </main>
  )
}
