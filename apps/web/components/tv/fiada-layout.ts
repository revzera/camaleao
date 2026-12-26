export interface CardSpot { x: number; y: number; w: number; h: number }

const GAP = 20
/** Carta de verdade: nem faixa comprida, nem tira em pé. */
const MIN_RATIO = 0.75
const MAX_RATIO = 2.5
const MAX_WIDTH = 520

/** Quantas linhas o texto ocupa, quebrando só entre palavras. */
function linesOf(text: string, perLine: number): number {
  let lines = 1
  let used = 0
  for (const { length } of text.split(' ')) {
    if (length > perLine) return Infinity
    if (used && used + 1 + length > perLine) { lines++; used = length }
    else used += (used ? 1 : 0) + length
  }
  return lines
}

const MAX_FONT = 58
const MIN_FONT = 20
function fontFor(text: string, w: number, h: number): number {
  for (let size = MAX_FONT; size > MIN_FONT; size--) {
    if (linesOf(text, Math.floor(w / (size * 0.54))) * size * 1.1 <= h) return size
  }
  return MIN_FONT
}

/** Cartas em fileiras na mesa, na grade que deixa a letra maior. `strip` é a
 *  altura guardada embaixo do texto. */
export function layCards(texts: string[], w: number, h: number, strip = 0): { font: number; spots: CardSpot[] } {
  const count = texts.length
  let best = { font: 0, cols: 1, w: 0, h: 0 }
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols)
    const cw = Math.min(MAX_WIDTH, (w - GAP * (cols - 1)) / cols)
    const ch = Math.min((h - GAP * (rows - 1)) / rows, cw / MIN_RATIO, 330)
    if (cw / ch > MAX_RATIO && cols < count) continue
    const font = Math.min(...texts.map((text) => fontFor(text, cw - 32, ch - strip - 32)))
    // Empate na letra: a carta maior.
    if (font > best.font || (font === best.font && cw * ch > best.w * best.h)) best = { font, cols, w: cw, h: ch }
  }
  const rows = Math.ceil(count / best.cols)
  const top = (h - rows * best.h - (rows - 1) * GAP) / 2
  const spots = texts.map((_, i) => {
    const row = Math.floor(i / best.cols)
    const inRow = row === rows - 1 ? count - best.cols * row : best.cols
    const left = (w - inRow * best.w - (inRow - 1) * GAP) / 2
    return { x: left + (i % best.cols) * (best.w + GAP), y: top + row * (best.h + GAP), w: best.w, h: best.h }
  })
  return { font: best.font, spots }
}

const TILTS = [-1.7, 1.2, -0.7, 1.8, -1.3, 0.8, 1.5]
/** Ninguém põe carta na mesa toda alinhada. */
export const tiltOf = (i: number) => TILTS[i % TILTS.length]
