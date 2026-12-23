import { prisma } from '@/lib/db/prisma'

/**
 * O jogador tem papel nesta partida? Toda rota que devolve ou grava conteúdo
 * de uma partida precisa checar isto: estar logado prova quem é a pessoa, não
 * que ela está neste jogo.
 */
export async function isParticipant(gameId: string, playerId: string): Promise<boolean> {
  const row = await prisma.assignment.findUnique({
    where: { gameId_playerId: { gameId, playerId } },
    select: { playerId: true },
  })
  return row !== null
}
