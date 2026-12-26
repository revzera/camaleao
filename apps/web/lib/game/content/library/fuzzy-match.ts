/**
 * Normalização + distância de edição para o modo top10-duvido: permite que o
 * jogador erre a grafia (acento, letra trocada) sem que o servidor rejeite uma
 * resposta que "no fundo" está certa.
 */

export function normalize(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // remove acentos
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Damerau-Levenshtein (transposição de letras adjacentes conta como 1 erro, não 2). */
export function editDistance(a: string, b: string): number {
  const al = a.length
  const bl = b.length
  if (al === 0) return bl
  if (bl === 0) return al

  const d: number[][] = Array.from({ length: al + 1 }, () => new Array(bl + 1).fill(0))
  for (let i = 0; i <= al; i++) d[i][0] = i
  for (let j = 0; j <= bl; j++) d[0][j] = j

  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(
        d[i - 1][j] + 1, // remoção
        d[i][j - 1] + 1, // inserção
        d[i - 1][j - 1] + cost, // substituição
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + cost) // transposição
      }
    }
  }
  return d[al][bl]
}

function thresholdFor(length: number): number {
  if (length <= 4) return 0
  if (length <= 8) return 1
  return 2
}

export interface MatchTarget {
  /** Identificador do item canônico (ex.: o próprio nome). */
  id: string
  /** Nome canônico + aliases aceitos (sinônimo legítimo, ex.: "SP" / "São Paulo"). */
  names: string[]
  /** Valor de exibição só pro reveal final (ex.: população, faturamento) — nunca usado no match. */
  value?: string
}

/**
 * Casa um texto digitado contra uma lista de itens candidatos, tolerando erro
 * de digitação. Retorna o item mais próximo dentro do threshold, ou null se
 * nenhum bater ou se houver ambiguidade (dois itens diferentes igualmente
 * próximos — melhor rejeitar do que arriscar um match errado).
 */
export function fuzzyMatch(input: string, targets: MatchTarget[]): string | null {
  const normalizedInput = normalize(input)
  if (!normalizedInput) return null

  let bestId: string | null = null
  let bestDistance = Infinity
  let ambiguous = false

  for (const target of targets) {
    for (const name of target.names) {
      const normalizedName = normalize(name)
      const distance = editDistance(normalizedInput, normalizedName)
      const threshold = thresholdFor(normalizedName.length)
      if (distance > threshold) continue

      if (distance < bestDistance) {
        bestDistance = distance
        bestId = target.id
        ambiguous = false
      } else if (distance === bestDistance && target.id !== bestId) {
        ambiguous = true
      }
    }
  }

  return ambiguous ? null : bestId
}
