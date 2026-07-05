import { NextResponse } from 'next/server'
import { getTop10ListSummaries } from '@/lib/game/content/library/top10'

// Só título/categoria — nunca os itens da lista (isso teria que ficar secreto).
export async function GET() {
  return NextResponse.json(getTop10ListSummaries())
}
