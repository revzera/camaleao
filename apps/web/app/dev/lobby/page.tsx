'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { LobbyRealtime } from '@/components/lobby/lobby-realtime'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'

const FACES = ['micah-01', 'adv-10', 'emoji-02', 'smile-06', null, 'micah-06', 'adv-05', 'smile-03', 'micah-10', 'emoji-01']
const NICKS = ['Ricardo', 'Bia', 'Caio', 'Duda', 'Enzo', 'Fê', 'Gil', 'Hugo', 'Iara', 'João', 'Maria Eduarda', 'Kaká', 'Lu', 'Nando', 'Otávio', 'Pri', 'Rafa', 'Sofia', 'Tati', 'Vitor']

/** Lobby com gente de mentira: /dev/lobby?n=6&host=1 (n = pessoas, host = 0 ou 1). */
function Preview() {
  const params = useSearchParams()
  const count = Math.min(NICKS.length, Math.max(1, Number(params.get('n') ?? 6)))
  const isHost = params.get('host') !== '0'
  const players = NICKS.slice(0, count).map((nick, i) => ({
    id: `p${i}`, nick, face: FACES[i] ?? null, color: PLAYER_COLORS[i % PLAYER_COLORS.length], isHost: i === 0, connected: true,
  }))
  return (
    <LobbyRealtime
      roomCode="ABCD23"
      initialPlayers={players}
      initialStats={{ p1: { games: 5, wins: 3 } }}
      currentPlayerId={isHost ? 'p0' : 'p1'}
      currentNick={isHost ? 'Ricardo' : 'Bia'}
      isHost={isHost}
      inviteUrl="https://example.com/room/ABCD23"
    />
  )
}

export default function DevLobbyPage() {
  return <Suspense><Preview /></Suspense>
}
