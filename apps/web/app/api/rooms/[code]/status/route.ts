import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

// Endpoint deliberadamente enxuto: retorna SÓ o status da sala. Existe pra
// rede de segurança do jogo em andamento (components/game/game-screen.tsx),
// que a cada poucos segundos só precisa saber se a sala voltou pro LOBBY —
// não os players, config, nem as stats. O GET /api/rooms/[code] completo
// recalcula getRoomStats (varre TODO o histórico de partidas da sala) a cada
// chamada; usá-lo só pra ler um enum era desperdício que crescia com a
// duração da sessão. Ver auditoria de performance (achado P0).
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const room = await prisma.room.findUnique({
    where: { code: code.toUpperCase() },
    select: { status: true },
  })
  if (!room) {
    return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
  }
  return NextResponse.json({ status: room.status })
}
