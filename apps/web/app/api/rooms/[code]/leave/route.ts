import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getPlayerId, SESSION_COOKIE_NAME } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'
import { getRoomChannel } from '@/lib/realtime/server'
import { getActiveGame, handlePlayerLeftGame } from '@/lib/game/engine'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const room = await prisma.room.findUnique({
    where: { code: code.toUpperCase() },
    include: { players: { orderBy: { joinedAt: 'asc' } } },
  })
  if (!room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })

  const player = room.players.find((p) => p.id === playerId)
  if (!player) return NextResponse.json({ error: 'Você não está nesta sala' }, { status: 404 })

  // Se o host sair, passa o host para o próximo jogador
  if (player.isHost) {
    const next = room.players.find((p) => p.id !== playerId)
    if (next) {
      await prisma.player.update({ where: { id: next.id }, data: { isHost: true } })
      await prisma.room.update({ where: { id: room.id }, data: { hostPlayerId: next.id } })
    }
  }

  // Reconcilia turno/rodada ANTES de deletar (delete cascateia e apaga
  // Assignment/Clue/Answer do jogador — depois disso a matemática de turno
  // já leria dados incompletos, ver handlePlayerLeftGame).
  if (room.status === 'IN_GAME') {
    const activeGame = await getActiveGame(room.id)
    if (activeGame) {
      try {
        await handlePlayerLeftGame(activeGame.id, playerId, { removePlayer: true })
      } catch (err) {
        // A saída continua (o deleteMany abaixo cobre), mas sem sumir do log:
        // é aqui que uma partida travaria.
        console.error('[leave] falha ao ajustar a partida', { gameId: activeGame.id, err })
      }
    }
  }

  // deleteMany em vez de delete: idempotente. Se uma segunda chamada de
  // /leave concorrente (duplo clique, retry) já apagou o jogador entre o
  // find acima e aqui, isso não deve virar erro 500 — sair de novo de algo
  // que já saiu é um no-op, não uma falha.
  await prisma.player.deleteMany({ where: { id: playerId } })

  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)

  try {
    await getRoomChannel(code.toUpperCase()).publish('player:left', { playerId })
  } catch { /* ignora */ }

  return NextResponse.json({ ok: true })
}
