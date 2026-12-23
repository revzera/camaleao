// Helpers pra testes de integração que batem no banco real (mesmo
// DATABASE_URL do dev). Todo relacionamento em schema.prisma sai de Room com
// onDelete: Cascade, então apagar a Room limpa tudo (Players, Games,
// Assignments, Votes, Clues, Answers, PlayerNotes) numa chamada só.
import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@/lib/db/generated/client'
import { submitClue } from '@/lib/game/engine'

const j = (v: unknown) => v as unknown as Prisma.InputJsonValue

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

/** Espera a jogada em andamento antes de apagar. Um teste que estoura o tempo
 * deixa a transação dele viva: ela segura o Game e o delete seguraria a Room,
 * um esperando o outro (deadlock). O app não apaga salas, só os testes. */
export async function cleanupTestRoom(roomId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Game" WHERE "roomId" = ${roomId} FOR UPDATE`
    await tx.room.deleteMany({ where: { id: roomId } })
  }, { timeout: 30_000, maxWait: 20_000 })
}

/** who-am-i: atalho de setup pra testes cujo objetivo NÃO é a votação de
 * personagens em si (guess, "outros", segurança de payload). Atribui um
 * personagem distinto a cada jogador direto no banco e pula pra `discussion`,
 * evitando ~12 transações interativas sequenciais contra o Neon (que somam
 * ~28s e flertam com o testTimeout — ver [[project-prisma-neon-transaction-hang]]).
 * Os testes que de fato exercitam a mecânica de votação continuam usando o
 * loop real. Retorna o mapa playerId → nome do personagem atribuído. */
export async function seedWhoAmIToDiscussion(gameId: string): Promise<Record<string, string>> {
  const assignments = await prisma.assignment.findMany({ where: { gameId } })
  const byPlayer: Record<string, string> = {}
  for (let i = 0; i < assignments.length; i++) {
    const character = `Personagem Teste ${i + 1}`
    byPlayer[assignments[i].playerId] = character
    await prisma.assignment.update({
      where: { id: assignments[i].id },
      data: { secret: j({ character, image: null }) },
    })
  }
  const game = await prisma.game.findUnique({ where: { id: gameId } })
  const snap = (game!.configSnap as Record<string, unknown>) ?? {}
  await prisma.game.update({
    where: { id: gameId },
    data: {
      phase: 'discussion',
      configSnap: j({ ...snap, assignQueue: [], pendingVotes: {} }),
    },
  })
  return byPlayer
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
