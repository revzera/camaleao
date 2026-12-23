import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getPlayerId } from '@/lib/session'
import { isParticipant } from '@/lib/game/participants'
import { prisma } from '@/lib/db/prisma'

// Anotação privada do jogador (Quem Sou Eu) — só o próprio autor lê/escreve.
// Nunca é exposta a outros jogadores enquanto a partida roda (ver §5 do
// CLAUDE.md); só entra no payload de reveal depois que a partida acaba.

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  if (!(await isParticipant(gameId, playerId))) {
    return NextResponse.json({ error: 'Você não está nesta partida' }, { status: 403 })
  }

  const note = await prisma.playerNote.findUnique({
    where: { gameId_playerId: { gameId, playerId } },
    select: { text: true },
  })
  return NextResponse.json({ text: note?.text ?? '' })
}

const bodySchema = z.object({ text: z.string().max(500) })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: gameId } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  if (!(await isParticipant(gameId, playerId))) {
    return NextResponse.json({ error: 'Você não está nesta partida' }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Anotação inválida' }, { status: 400 })

  await prisma.playerNote.upsert({
    where: { gameId_playerId: { gameId, playerId } },
    update: { text: parsed.data.text },
    create: { gameId, playerId, text: parsed.data.text },
  })

  return NextResponse.json({ ok: true })
}
