// As contas do Stop, sem servidor: a tela também usa.
import { slugId } from '../content/draw'

export const STOP_MIN_THEMES = 4
export const STOP_MAX_THEMES = 10
export const STOP_THEME_MAX = 24
export const STOP_ANSWER_MAX = 28
export const STOP_ROUNDS = [3, 5, 8] as const
export const STOP_TIMES = [60, 90, 120] as const
/** A letra rodando na tela, antes de poder escrever. */
export const STOP_INTRO_MS = 3500
/** Depois do STOP, o tempo pros celulares entregarem o que estava escrito. */
export const STOP_COLLECT_MS = 4000

/** Sem as letras que ninguém consegue preencher (H, K, Q, W, X, Y, Z). */
export const STOP_LETTERS = [...'ABCDEFGIJLMNOPRSTUV']

/** Os temas sugeridos, na ordem em que aparecem. Os oito primeiros já vêm escolhidos. */
const THEME_EMOJI: Record<string, string> = {
  Nome: '👋', Comida: '🍔', Lugar: '🌎', Animal: '🐊', 'Filme ou série': '🎬', Famoso: '🕶️', 'Desculpa pra faltar': '🤒', 'Motivo de briga': '🥊',
  'Tem na mochila': '🎒', 'Presente ruim': '🎁', Profissão: '👷', 'Coisa de vó': '👵', 'Coisa que fede': '🤢', 'Dá pra gritar na rua': '📢',
  'Música ou cantor': '🎤', Marca: '🏷️', Esporte: '⚽', 'Tem no banheiro': '🚿', 'Motivo de demissão': '📦', 'Pior nome de filho': '👶',
  'Fruta ou legume': '🍉', 'Superpoder inútil': '🦸', 'Motivo pra terminar': '💔', Vilão: '😈',
}
export const STOP_THEMES = Object.keys(THEME_EMOJI)
export const themeEmoji = (theme: string) => THEME_EMOJI[theme] ?? '✏️'
export const STOP_DEFAULT_THEMES: string[] = STOP_THEMES.slice(0, 8)

export const cleanText = (text: string) => text.replace(/\s+/g, ' ').trim()
/** Dois temas são o mesmo se só mudam acento, maiúscula ou espaço. */
export const keyOf = (text: string) => slugId(text) || text.toLowerCase()

/** Os temas que valem: limpos, sem repetir, até dez. Faltando, completa com os do jogo. */
export function themesFrom(value: unknown): string[] {
  const seen = new Set<string>()
  const keep = (list: unknown[]) => list
    .filter((t): t is string => typeof t === 'string').map((t) => cleanText(t).slice(0, STOP_THEME_MAX).trim())
    .filter((t) => t && !seen.has(keyOf(t)) && !!seen.add(keyOf(t)))
  const chosen = keep(Array.isArray(value) ? value : []).slice(0, STOP_MAX_THEMES)
  if (chosen.length === 0) return [...STOP_DEFAULT_THEMES]
  return chosen.length >= STOP_MIN_THEMES ? chosen : [...chosen, ...keep([...STOP_THEMES])].slice(0, STOP_MIN_THEMES)
}

const ARTICLE = /^(o|a|os|as|um|uma|uns|umas) (?=.)/
const plain = (text: string) => slugId(text).replaceAll('-', ' ')

/** Começa com a letra? "O Rei Leão" serve pra O e pra R. */
export function fitsLetter(text: string, letter: string): boolean {
  const words = plain(text), l = letter.toLowerCase()
  return words.startsWith(l) || words.replace(ARTICLE, '').startsWith(l)
}
export const isFull = (answers: string[], letter: string) => answers.length > 0 && answers.every((a) => fitsLetter(a, letter))

/** Quantas pessoas derrubam uma resposta: mais da metade de quem não escreveu. */
export const strikesNeeded = (people: number) => Math.floor(Math.max(1, people - 1) / 2) + 1

export type StopAnswers = Record<string, string[]>
/** tema -> autor -> quem contestou */
export type StopStrikes = Record<string, Record<string, string[]>>

/** Um tema já corrigido: 10 sozinha, 5 repetida, 0 fora. */
/** Mesma resposta, sem ligar pra acento, maiúscula nem artigo. */
export const sameAnswer = (a: string, b: string) => plain(a).replace(ARTICLE, '') === plain(b).replace(ARTICLE, '')

export function scoreTheme({ answers, theme, letter, strikes, people }: {
  answers: StopAnswers; theme: number; letter: string; strikes: StopStrikes; people: string[]
}) {
  const rows = people.map((playerId) => {
    const text = answers[playerId]?.[theme] ?? ''
    const against = (strikes[theme]?.[playerId] ?? []).filter((id) => people.includes(id))
    const out: 'vazia' | 'letra' | 'contestada' | null = !text ? 'vazia'
      : !fitsLetter(text, letter) ? 'letra' : against.length >= strikesNeeded(people.length) ? 'contestada' : null
    return { playerId, text, against, out }
  })
  return rows.map((row) => ({
    ...row,
    points: row.out ? 0 : rows.some((o) => o !== row && !o.out && sameAnswer(o.text, row.text)) ? 5 : 10,
  }))
}
export type StopRow = ReturnType<typeof scoreTheme>[number]

/** Junta quem escreveu a mesma coisa. Fora de jogo vai pro fim, e as em branco viram um grupo só. */
export function groupRows(rows: StopRow[]): StopRow[][] {
  const groups: StopRow[][] = []
  for (const row of rows) {
    const mate = groups.find(([first]) => (row.out === 'vazia' ? first.out === 'vazia' : first.out !== 'vazia' && sameAnswer(first.text, row.text)))
    if (mate) mate.push(row)
    else groups.push([row])
  }
  // A contestada fica onde está: mudar de lugar no meio dos toques faria errar o alvo.
  const last = ([first]: StopRow[]) => (first.out === 'vazia' ? 2 : first.out === 'letra' ? 1 : 0)
  return groups.sort((a, b) => last(a) - last(b))
}
