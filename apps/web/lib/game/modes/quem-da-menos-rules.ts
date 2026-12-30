import type { LeilaoPack } from '../content/library/quem-da-menos'

/** Regras puras do Quem Dá Menos: celular, TV e servidor usam as mesmas. */
export const LEILAO_WORDS = 7
export const LEILAO_TARGET = 4
export const LEILAO_MAX_BID = 5
/** Sem leilão, todo time joga com esta conta. */
export const LEILAO_FIXED = 3
/** Abrir a palavra leva mais conversa que responder um lance. */
export const LEILAO_OPEN_SEC = 30
export const LEILAO_BID_SEC = 20
/** Tempo pra largar o celular e olhar pro pivô antes da primeira dica. */
export const LEILAO_INTRO_MS = 4000
export const LEILAO_TIMES = [20, 30, 45] as const

export const LEILAO_STYLES = {
  leilao: { name: 'Com leilão', desc: 'Os times disputam quem faz com menos dicas.' },
  direto: { name: 'Sem leilão', desc: `Os times se revezam, sempre com ${LEILAO_FIXED} dicas.` },
} as const
export type LeilaoStyle = keyof typeof LEILAO_STYLES

export const leilaoStyleOf = (v: unknown): LeilaoStyle => (v === 'direto' ? v : 'leilao')
export const packOf = (v: unknown): LeilaoPack => (v === 'dia' || v === 'brasil' || v === 'dificil' ? v : 'misto')
export const secondsOf = (v: unknown) => LEILAO_TIMES.find((n) => n === v) ?? 30

export type Side = 0 | 1
export const other = (side: Side): Side => (side === 0 ? 1 : 0)
export const LEILAO_TEAMS = [{ name: 'Rosa', color: '#C0418A' }, { name: 'Azul', color: '#1E7FA8' }] as const

/** `n` null = duvidou. `playerId` null = o tempo decidiu. */
export interface LeilaoBid { side: Side; playerId: string | null; n: number | null }
export interface LeilaoResult {
  word: string
  /** O time que deu as dicas. */
  side: Side
  /** Em qual dica acertou. null = não acertou. */
  hitAt: number | null
  of: number
  won: Side
  pivotId: string
}
export const scoreOf = (history: LeilaoResult[]): [number, number] => [history.filter((h) => h.won === 0).length, history.filter((h) => h.won === 1).length]
export const isOver = (history: LeilaoResult[]) => history.length >= LEILAO_WORDS || scoreOf(history).some((n) => n >= LEILAO_TARGET)
export const lowest = (bids: LeilaoBid[]): number | null => bids.reduce<number | null>((low, b) => b.n ?? low, null)
