import { NextResponse } from 'next/server'
import Ably from 'ably'
import { getPlayerId } from '@/lib/session'

export async function GET() {
  const playerId = await getPlayerId()
  if (!playerId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const key = process.env.ABLY_API_KEY
  if (!key) {
    return NextResponse.json({ error: 'Ably não configurado' }, { status: 503 })
  }

  const client = new Ably.Rest({ key })
  const tokenRequest = await client.auth.createTokenRequest({
    clientId: playerId,
  })

  return NextResponse.json(tokenRequest)
}
