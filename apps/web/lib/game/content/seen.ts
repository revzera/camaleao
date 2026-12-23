// Memória do que cada aparelho já viu (PlayerDevice + SeenContent) e do uso
// geral (ContentUsage). É só preferência de sorteio: se falhar, o jogo segue.
import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@/lib/db/generated/client'
import type { ShownContent } from '../types'
import type { DrawMemory } from './draw'

type Client = typeof prisma | Prisma.TransactionClient

// O código pode chegar ao ar antes da migração. Perguntar ao Postgres se a
// tabela existe não dá erro; consultar uma que não existe derrubaria a
// transação da partida.
let ready = false
async function memoryReady(client: Client): Promise<boolean> {
  if (ready) return true
  const [row] = await client.$queryRaw<{ ok: boolean }[]>`
    SELECT to_regclass('"PlayerDevice"') IS NOT NULL AND to_regclass('"SeenContent"') IS NOT NULL AS ok`
  ready = row?.ok === true
  return ready
}

/** Tudo que o sorteio precisa saber, numa consulta só. */
export async function loadDrawMemory(client: Client, roomId: string, modeId: string): Promise<DrawMemory> {
  const prefix = `${modeId}:`
  const memory: DrawMemory = { usage: {}, seen: {} }

  if (!(await memoryReady(client))) {
    const rows = await client.contentUsage.findMany({ where: { id: { startsWith: prefix } } })
    for (const r of rows) memory.usage[r.id.slice(prefix.length)] = r.timesUsed
    return memory
  }

  const rows = await client.$queryRaw<{ id: string; times: number; by: number; last: number }[]>`
    SELECT COALESCE(s.id, u.id) AS id,
           COALESCE(u.times, 0)::int AS times,
           COALESCE(s.by, 0)::int AS by,
           COALESCE(s.last, 0)::float8 AS last
    FROM (
      SELECT substr(id, ${prefix.length + 1}::int) AS id, "timesUsed" AS times
      FROM "ContentUsage" WHERE starts_with(id, ${prefix})
    ) u
    FULL JOIN (
      SELECT c."contentId" AS id, count(*) AS by, extract(epoch FROM max(c."lastSeenAt")) * 1000 AS last
      FROM "Player" p
      JOIN "PlayerDevice" d ON d."playerId" = p.id
      JOIN "SeenContent" c ON c."deviceId" = d."deviceId" AND c."modeId" = ${modeId}
      WHERE p."roomId" = ${roomId}
      GROUP BY c."contentId"
    ) s ON s.id = u.id`
  for (const r of rows) {
    if (r.times > 0) memory.usage[r.id] = r.times
    if (r.by > 0) memory.seen[r.id] = { by: r.by, last: r.last }
  }
  return memory
}

/** Anota o que acabou de aparecer pra sala. Sempre FORA da trava da partida. */
export async function recordShown(roomId: string, modeId: string, shown: ShownContent[]): Promise<void> {
  if (shown.length === 0) return
  const ids = shown.map((s) => s.id)
  const hiddenFrom = shown.map((s) => s.hiddenFrom ?? '')
  // ORDER BY: duas salas gravando os mesmos itens pegam as linhas na mesma
  // ordem, então uma espera a outra em vez de travarem entre si.
  try {
    await prisma.$executeRaw`
      INSERT INTO "ContentUsage" (id, "timesUsed", "updatedAt")
      SELECT DISTINCT ${`${modeId}:`} || i, 1, now() AT TIME ZONE 'UTC' FROM unnest(${ids}::text[]) i ORDER BY 1
      ON CONFLICT (id) DO UPDATE
      SET "timesUsed" = "ContentUsage"."timesUsed" + 1, "updatedAt" = EXCLUDED."updatedAt"`
    if (!(await memoryReady(prisma))) return
    await prisma.$executeRaw`
      INSERT INTO "SeenContent" ("deviceId", "modeId", "contentId", "lastSeenAt", "timesSeen")
      SELECT DISTINCT d."deviceId", ${modeId}, i.id, now() AT TIME ZONE 'UTC', 1
      FROM "Player" p
      JOIN "PlayerDevice" d ON d."playerId" = p.id
      CROSS JOIN unnest(${ids}::text[], ${hiddenFrom}::text[]) AS i(id, hidden)
      WHERE p."roomId" = ${roomId} AND i.hidden <> p.id
      ORDER BY 1, 3
      ON CONFLICT ("deviceId", "modeId", "contentId") DO UPDATE
      SET "timesSeen" = "SeenContent"."timesSeen" + 1, "lastSeenAt" = EXCLUDED."lastSeenAt"`
  } catch (err) {
    console.error('[seen] não deu pra anotar o conteúdo visto', { modeId, err })
  }
}

/** Liga o jogador desta sala ao aparelho dele. */
export async function linkPlayerDevice(playerId: string, deviceId: string): Promise<void> {
  try {
    if (!(await memoryReady(prisma))) return
    await prisma.playerDevice.upsert({
      where: { playerId }, create: { playerId, deviceId }, update: { deviceId },
    })
  } catch (err) {
    console.error('[seen] não deu pra ligar o jogador ao aparelho', { err })
  }
}
