import { NextRequest, NextResponse } from 'next/server'
import { getTvRoomId, loadTvState, markTv } from '@/lib/game/tv'
import { simpleScreen } from '@/lib/game/tv-simple'
import { siteUrlOf } from '@/lib/game/site-url'

/** O que a TV simples mostra agora. Consultar também diz que ela está ligada. */
export async function GET(req: NextRequest) {
  const roomId = await getTvRoomId()
  if (roomId) await markTv(roomId, true)
  const state = roomId ? await loadTvState(roomId) : null
  return NextResponse.json(simpleScreen(state, siteUrlOf(req.headers.get('host'))), { headers: { 'Cache-Control': 'no-store' } })
}
