import { NextRequest, NextResponse } from 'next/server'
import { getPlayerId } from '@/lib/session'
import { prisma } from '@/lib/db/prisma'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const [assignment, game] = await Promise.all([
    prisma.assignment.findUnique({
      where: { gameId_playerId: { gameId, playerId } },
      select: { role: true, isDealer: true, secret: true },
    }),
    prisma.game.findUnique({ where: { id: gameId }, select: { modeId: true, phase: true } }),
  ])

  if (!assignment) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  // Quem Sou Eu: é o único jogador que NUNCA pode saber o próprio segredo —
  // todo mundo mais vê (via /others), só ele não, até a revelação final.
  if (game?.modeId === 'who-am-i' && game.phase !== 'reveal') {
    return NextResponse.json({ ...assignment, secret: { character: null } })
  }

  // Impostor Disfarçado: commonTerm/outlierTerm/theme só existem no secret
  // pra alimentar o reveal no final — nunca deveriam ir pro jogador antes
  // disso (bug achado escrevendo um teste de isolamento entre dois
  // jogadores reais: o card devolvido aqui vazava o termo comum pro
  // impostor, entregando de graça quem é o destoante e furando o design
  // central do modo — "o impostor não sabe que é o impostor", ver
  // lib/game/modes/hidden-name.ts). Cada jogador só pode ver o próprio
  // "name" até a fase de reveal.
  if (game?.modeId === 'hidden-name' && game.phase !== 'reveal') {
    const secret = assignment.secret as Record<string, unknown>
    // `role` também é segredo aqui: dizer 'impostor' a quem não sabe que é o
    // impostor entrega o jogo pra quem olhar a resposta da rede.
    return NextResponse.json({ ...assignment, role: 'civilian', secret: { name: secret.name } })
  }

  return NextResponse.json(assignment)
}
