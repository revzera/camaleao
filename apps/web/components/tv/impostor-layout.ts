/** Largura média de uma letra, em relação ao tamanho dela. */
const LETTER = 0.55

/** Quantas linhas um texto ocupa, quebrando nas palavras. */
export function linesOf(text: string, width: number, font: number): number {
  const fit = Math.max(1, Math.floor(width / (font * LETTER)))
  let lines = 1
  let used = 0
  // O navegador também quebra depois do hífen ("guarda-chuva").
  for (const [i, word] of text.split(/\s+|(?<=-)(?=\S)/).entries()) {
    if (i && used && used + 1 + word.length > fit) { lines++; used = 0 }
    // Palavra maior que a linha quebra no meio.
    if (word.length > fit) { lines += Math.ceil(word.length / fit) - 1; used = word.length % fit }
    else used += (used ? 1 : 0) + word.length
  }
  return lines
}

/** A maior letra em que o texto cabe no espaço, e quantas linhas mostrar. */
export function fitText(text: string, width: number, height: number, max: number, min = 20): { font: number; lines: number } {
  let font = max
  while (font > min && linesOf(text, width, font) * font * 1.15 > height) font--
  return { font, lines: Math.max(1, Math.floor(height / (font * 1.15))) }
}

/** Lugares da mesa na fase de dicas. */
export function seatGrid(people: number, height: number) {
  const cols = people <= 8 ? 2 : 3
  const rows = Math.ceil(people / cols)
  return { width: (1184 - (cols - 1) * 16) / cols, height: Math.min(200, (height - (rows - 1) * 14) / rows) }
}

/** Uma tela da conversa: uma rodada, com quem cabe nela. */
export interface TalkPage { round: number; ids: string[] }

export const SEAT_MEDAL = (height: number) => Math.min(116, height - 22)
export const seatText = (seat: { width: number; height: number }) => ({ width: seat.width - SEAT_MEDAL(seat.height) - 58, height: seat.height - 32 })

/** Uma rodada por tela. Resposta comprida demais pro balão divide a mesa em
 *  duas telas, com balões maiores: na conversa nada sai cortado. */
export function talkPages(ids: string[], rounds: number[], textOf: (id: string, round: number) => string, height: number): TalkPage[] {
  const fits = (list: string[], round: number) => {
    const room = seatText(seatGrid(list.length, height))
    return list.every((id) => linesOf(textOf(id, round), room.width, 20) <= Math.floor(room.height / 23))
  }
  return rounds.flatMap((round) => {
    if (ids.length <= 4 || fits(ids, round)) return [{ round, ids }]
    const half = Math.ceil(ids.length / 2)
    return [{ round, ids: ids.slice(0, half) }, { round, ids: ids.slice(half) }]
  })
}
