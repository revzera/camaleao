import { NextResponse } from 'next/server'
import { getTvRoomId, markTv } from '@/lib/game/tv'

/** A página da TV está fechando. O cookie fica: abrir de novo volta pra mesma sala. */
export async function POST() {
  const roomId = await getTvRoomId()
  if (roomId) await markTv(roomId, false)
  return NextResponse.json({ ok: true })
}
