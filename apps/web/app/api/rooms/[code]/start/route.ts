import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { modeOptions } from '@/lib/game/mode-options'
import { getPlayerId } from '@/lib/session'
import { startGame } from '@/lib/game/engine'
import { getRoomChannel } from '@/lib/realtime/server'
import type { WinRuleId, ContentSourceType } from '@/lib/game/types'

const bodySchema = z.object({
  modeId: z.string().min(1),
  winRule: z
    .enum([
      'IMPOSTOR_VOTED_LOSES',
      'IMPOSTOR_VOTED_BUT_GUESSES_WINS',
      'IMPOSTOR_NOT_VOTED_WINS',
      'TIE_NO_ELIMINATION',
      'TIE_REVOTE',
    ])
    .optional(),
  contentSource: z.enum(['library', 'hostCustom']),
  impostorCount: z.number().int().min(1).max(8).optional(),
  rounds: z.number().int().min(1).max(20).optional(),
  category: z.string().optional(),
  // word-hint
  customWord: z.string().max(60).optional(),
  customHint: z.string().max(200).optional(),
  customQuestions: z.string().max(2000).optional(),
  // hidden-name
  commonTerm: z.string().max(60).optional(),
  outlierTerm: z.string().max(60).optional(),
  // top10-duvido
  customItems: z.string().max(2000).optional(),
  livesPerPlayer: z.number().int().min(1).max(9).optional(),
  top10EndRule: z.enum(['lives', 'list']).optional(),
  listId: z.string().optional(),
  excludedCategories: z.array(z.string()).optional(),
  // who-knows-you
  ...modeOptions,
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const playerId = await getPlayerId()
  if (!playerId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Config inválida' }, { status: 400 })

  try {
    // Tudo que passou no schema vai junto: copiar campo por campo já deixou opção de fora.
    const { winRule, contentSource, ...options } = parsed.data
    const game = await startGame(code.toUpperCase(), playerId, {
      ...options,
      winRule: winRule as WinRuleId | undefined,
      contentSource: contentSource as ContentSourceType,
    })

    try {
      await getRoomChannel(code.toUpperCase()).publish('game:started', { gameId: game.id })
    } catch {
      // Ably indisponível — ignora
    }

    return NextResponse.json({ gameId: game.id }, { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro ao iniciar jogo'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
