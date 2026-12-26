import { prisma } from '@/lib/db/prisma'
import { tvStatus } from './tv-status'

// Exclui caracteres ambíguos (0/O, 1/I/L)
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

export function generateRoomCode(): string {
  return Array.from(
    { length: CODE_LENGTH },
    () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
  ).join('')
}

export async function generateUniqueRoomCode(maxAttempts = 10): Promise<string> {
  for (let i = 0; i < maxAttempts; i++) {
    const code = generateRoomCode()
    const existing = await prisma.room.findUnique({ where: { code } })
    if (!existing) return code
  }
  throw new Error('Não foi possível gerar um código único de sala')
}

// Lista PERMITIDA, não lista de proibidos: Room.config também guarda a palavra
// digitada pelo host e os ids já sorteados, incluindo o da partida atual. Um
// campo novo nasce escondido até alguém decidir que ele é público.
const PUBLIC_CONFIG_KEYS = [
  'modeId', 'winRule', 'contentSource', 'category', 'contentGranularity', 'selectedListId',
  'excludedCategories', 'rounds', 'impostorCount', 'livesPerPlayer', 'top10EndRule', 'teamsCount', 'playersPerTeam',
  'scoringMode', 'contentRating', 'answerTimeSec', 'qsmScoringMode',
  'oncaReaderId', 'oncaAdult', 'oncaGoal',
  'pistasGuess', 'pistasJudge', 'pistasPowers', 'pistasGoal', 'medidaStyle', 'medidaLength', 'wishes', 'hostAsks', 'summary',
] as const

function publicRoomConfig(raw: unknown, isHost: boolean): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const config = raw as Record<string, unknown>
  const visible: string[] = [...PUBLIC_CONFIG_KEYS]
  // O rascunho do que o host está digitando só volta pra ele mesmo.
  if (isHost) visible.push('customFieldValues')
  return Object.fromEntries(visible.filter((k) => k in config).map((k) => [k, config[k]]))
}

/**
 * Estado público da sala. `viewerPlayerId` decide se o rascunho de conteúdo
 * secreto do host (customFieldValues — palavra/dica/termos do modo
 * hostCustom) volta na resposta: só o próprio host pode ver o que ele mesmo
 * está digitando. Ver §5 do CLAUDE.md — o vazamento aqui era o mesmo
 * conteúdo que também não pode ir pro canal Ably (ver lobby-config/route.ts).
 */
/** Chamado a cada poucos segundos por cada pessoa no lobby: o placar da noite
 *  varre todas as partidas da sala, então só a página pede (`getRoomStats`). */
export async function getRoomPublicState(code: string, viewerPlayerId?: string | null) {
  const room = await prisma.room.findUnique({
    where: { code: code.toUpperCase() },
    select: {
      id: true,
      code: true,
      status: true,
      modeId: true,
      config: true,
      hostPlayerId: true,
      sessionMode: true,
      players: {
        select: {
          id: true,
          nick: true,
          color: true,
          face: true,
          isHost: true,
          connected: true,
          joinedAt: true,
        },
        orderBy: { joinedAt: 'asc' },
      },
    },
  })
  if (!room) return null

  const config = publicRoomConfig(room.config, viewerPlayerId === room.hostPlayerId)

  return { ...room, config, tv: tvStatus(room.config) }
}
