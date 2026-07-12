// Helpers pra testes de integração que batem no banco real (mesmo
// DATABASE_URL do dev). Todo relacionamento em schema.prisma sai de Room com
// onDelete: Cascade, então apagar a Room limpa tudo (Players, Games,
// Assignments, Votes, Clues, Answers, PlayerNotes) numa chamada só.
import { prisma } from '@/lib/db/prisma'
import { submitClue } from '@/lib/game/engine'

export interface TestRoom {
  room: Awaited<ReturnType<typeof prisma.room.create>>
  players: Awaited<ReturnType<typeof prisma.player.create>>[]
}

/** Cria uma sala com N jogadores (o primeiro é o host) e código aleatório
 * pra nunca colidir entre execuções de teste em paralelo. */
export async function createTestRoom(
  nicks: string[],
  opts?: { sessionMode?: 'local' | 'online' },
): Promise<TestRoom> {
  const code = `T${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  const room = await prisma.room.create({
    data: { code, status: 'LOBBY', sessionMode: opts?.sessionMode ?? 'online' },
  })
  const players: TestRoom['players'] = []
  for (const nick of nicks) {
    const p = await prisma.player.create({
      data: { roomId: room.id, nick, color: '#3A47A6', isHost: players.length === 0, connected: true },
    })
    players.push(p)
  }
  await prisma.room.update({ where: { id: room.id }, data: { hostPlayerId: players[0].id } })
  return { room, players }
}

export async function cleanupTestRoom(roomId: string): Promise<void> {
  await prisma.room.deleteMany({ where: { id: roomId } })
}

/** word-hint/hidden-name: dá uma dica por cada jogador da ordem de turno até
 * a fase auto-avançar pra discussion (ver submitClue no engine). Usado em
 * vários testes de integração pra chegar rápido na fase de votação. */
export async function playThroughClueGiving(gameId: string): Promise<void> {
  let cluesGiven = 0
  while (cluesGiven < 20) {
    const game = await prisma.game.findUnique({ where: { id: gameId } })
    if (game?.phase !== 'clueGiving') return
    const snap = game.configSnap as Record<string, unknown>
    const turnOrder = snap.turnOrder as string[]
    const clueCount = await prisma.clue.count({ where: { gameId } })
    const currentPlayerId = turnOrder[clueCount]
    if (!currentPlayerId) return
    await submitClue(gameId, currentPlayerId, `dica ${clueCount}`)
    cluesGiven++
  }
}
