/** O que se sabe do conteúdo de um modo na hora de sortear. */
export interface DrawMemory {
  /** Quantas vezes cada item já apareceu no app inteiro. */
  usage: Record<string, number>
  /** Entre as pessoas da sala: quantas já viram o item, e quando foi a última vez (ms). */
  seen: Record<string, { by: number; last: number }>
}

export const EMPTY_MEMORY: DrawMemory = { usage: {}, seen: {} }

interface DrawInput<T> {
  /** Já filtrado por categoria, baralho etc. */
  pool: readonly T[]
  idOf: (item: T) => string
  count?: number
  /** Ids que já saíram nesta sala, do mais antigo pro mais recente. */
  usedInRoom?: readonly string[]
  memory?: DrawMemory
  random?: () => number
}

/**
 * O único sorteio de conteúdo do app. Ordem de preferência:
 *   1. o que ainda não saiu nesta sala;
 *   2. o que menos gente presente já viu;
 *   3. o que foi visto há mais tempo;
 *   4. o menos usado no geral, com sorte no meio pra não ficar previsível.
 *
 * Nunca falha: com tudo já visto, volta o mais antigo; com menos itens que o
 * pedido, devolve os que existem. `usedInRoom` volta atualizado.
 */
export function drawContent<T>({
  pool, idOf, count = 1, usedInRoom = [], memory = EMPTY_MEMORY, random = Math.random,
}: DrawInput<T>): { items: T[]; usedInRoom: string[] } {
  const roomOrder = new Map(usedInRoom.map((id, i) => [id, i]))
  const picked = pool
    .map((item) => {
      const id = idOf(item)
      const seen = memory.seen[id]
      return {
        item,
        id,
        room: roomOrder.get(id) ?? -1,
        by: seen?.by ?? 0,
        last: seen?.last ?? 0,
        // Sorteio com peso 1/(usos+1): quanto menor a chave, mais cedo sai.
        luck: -Math.log(1 - random()) * ((memory.usage[id] ?? 0) + 1),
      }
    })
    .sort((a, b) =>
      Number(a.room >= 0) - Number(b.room >= 0) || a.by - b.by || a.last - b.last || a.room - b.room || a.luck - b.luck,
    )
    .slice(0, count)

  const ids = new Set(picked.map((p) => p.id))
  return {
    items: picked.map((p) => p.item),
    usedInRoom: [...usedInRoom.filter((id) => !ids.has(id)), ...ids],
  }
}

/** Id estável pra bibliotecas que só têm texto. */
export function slugId(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
