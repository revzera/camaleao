/** Largura média de uma letra, em relação ao tamanho dela. */
const LETTER = 0.51

/** Quantas linhas um texto ocupa, quebrando nas palavras. */
export function linesOf(text: string, width: number, font: number): number {
  const fit = Math.max(1, Math.floor(width / (font * LETTER)))
  let lines = 1
  let used = 0
  for (const word of text.split(/\s+/)) {
    if (used && used + 1 + word.length > fit) { lines++; used = 0 }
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

/** `columns`: as pessoas em uma ou duas listas, lado a lado. */
export interface CluePage { font: number; rounds: number[]; columns: string[][] }

export const TALK = { width: 1184, height: 496, gap: 24, nameWidth: (font: number) => Math.round(font * 9.6) }
const ROW_GAP = 5
const FONTS = [36, 32, 28, 25, 22, 20]
const HEAD = { font: 22, line: 25 }

/** Todas as dicas na discussão: uma linha por pessoa, uma coluna por rodada.
 *  Se não couber numa tela, vira uma rodada por vez, sem cortar nada. */
export function cluePages(ids: string[], rounds: number[], textOf: (id: string, round: number) => string, headOf: (round: number) => string): CluePage[] {
  if (!ids.length || !rounds.length) return []
  const cell = (font: number, shown: number, columns: number) =>
    ((TALK.width - (columns - 1) * TALK.gap) / columns - TALK.nameWidth(font)) / shown - 26
  const rowHeight = (id: string, shown: number[], font: number, columns: number) =>
    Math.max(1, ...shown.map((r) => linesOf(textOf(id, r), cell(font, shown.length, columns), font))) * Math.ceil(font * 1.15) + 11 + ROW_GAP
  // Com uma rodada só, a pergunta ocupa a largura toda.
  const room = (shown: number[], font: number) =>
    TALK.height - 8 - HEAD.line * Math.max(...shown.map((r) => linesOf(headOf(r), shown.length === 1 ? TALK.width : cell(font, shown.length, 1), HEAD.font)))
  function whole(shown: number[], most: 1 | 2): CluePage | undefined {
    for (const font of FONTS) {
      for (let n = 1; n <= most; n++) {
        const half = Math.ceil(ids.length / n)
        const columns = n === 1 ? [ids] : [ids.slice(0, half), ids.slice(half)]
        const tallest = Math.max(...columns.map((c) => c.reduce((h, id) => h + rowHeight(id, shown, font, n), 0)))
        if (tallest <= room(shown, font)) return { font, rounds: shown, columns }
      }
    }
  }
  const all = whole(rounds, 1)
  if (all) return [all]
  return rounds.flatMap((round) => {
    const one = whole([round], ids.length > 6 ? 2 : 1)
    if (one) return [one]
    const font = FONTS[FONTS.length - 1]
    const pages: CluePage[] = []
    let left = 0
    for (const id of ids) {
      const h = rowHeight(id, [round], font, 1)
      if (!pages.length || h > left) { pages.push({ font, rounds: [round], columns: [[]] }); left = room([round], font) }
      pages[pages.length - 1].columns[0].push(id)
      left -= h
    }
    return pages
  })
}
