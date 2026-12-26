// As contas do Na Medida, sem servidor: a tela também usa.

export const CLUE_MAX = 60

/** Até que distância do ponto vale quantos pontos, da faixa menor pra maior. */
export const BANDS = [
  { points: 4, reach: 4 },
  { points: 3, reach: 10 },
  { points: 2, reach: 18 },
  { points: 1, reach: 28 },
] as const
export const BULLSEYE = BANDS[0].points

export function pointsFor(target: number, guess: number): number {
  const distance = Math.abs(target - guess)
  return BANDS.find((b) => distance <= b.reach)?.points ?? 0
}

/** O Medidor ganha a média de quem confirmou: quanto mais claro o exemplo, mais ele leva. */
export function medidorPoints(points: number[]): number {
  if (points.length === 0) return 0
  return Math.round(points.reduce((a, b) => a + b, 0) / points.length)
}

/** Tira quebra de linha, espaço repetido e os caracteres invisíveis que bagunçam o texto dos outros. */
export function cleanClue(text: string): string {
  return text.replace(/[\p{Cc}\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/gu, ' ').replace(/\s+/g, ' ').trim()
}

export type MedidaLength = 'uma' | 'duas' | 'oito'
const FIXED_ROUNDS = 8

/** Rodadas fixas só fazem sentido quando uma volta inteira seria mais longa que isso. */
export function lengthOptions(people: number): MedidaLength[] {
  return people > FIXED_ROUNDS ? ['oito', 'uma', 'duas'] : ['uma', 'duas']
}
/** O que vale quando o host não escolheu, ou escolheu algo que não serve mais pra esse tanto de gente. */
export function lengthFor(wanted: unknown, people: number): MedidaLength {
  const chosen = lengthOptions(people).find((o) => o === wanted)
  return chosen ?? (people <= 4 ? 'duas' : people <= 10 ? 'uma' : 'oito')
}
export function roundsFor(length: MedidaLength, people: number): number {
  return length === 'oito' ? Math.min(FIXED_ROUNDS, people) : people * (length === 'duas' ? 2 : 1)
}

/** Os dois jeitos de jogar. O primeiro é o padrão. */
export const MEDIDA_STYLES = {
  situacao: { name: 'Quão bom é isso?', desc: 'A régua vai sempre de péssimo a perfeito. O Medidor conta uma situação daquele nível, tipo "comer pizza de ontem".' },
  opostos: { name: 'Réguas malucas', desc: 'Cada rodada tem dois opostos, tipo "Faria de graça" e "Nem por um milhão". O Medidor dá um exemplo que caiba ali.' },
} as const
export type MedidaStyle = keyof typeof MEDIDA_STYLES
export const styleOf = (value: unknown): MedidaStyle => (value === 'opostos' ? 'opostos' : 'situacao')
