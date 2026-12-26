import { editDistance, normalize } from '../content/library/fuzzy-match'
import type { FiadaWord } from '../content/library/conversa-fiada'
import type { FiadaRound } from './conversa-fiada'

/** Limite do que a pessoa escreve. Cabe no menor cartão da TV, com 13 na tela. */
export const MAX_TEXT = 80
export const FIADA_ROUNDS = [3, 5, 7]
export const FIADA_TIMES = [60, 90, 120, 0]
export const DEFAULT_ROUNDS = 5
export const DEFAULT_TIME = 90
/** Prazo do voto. Só existe quando a escrita também tem prazo. */
export const VOTE_SEC = 60
const TRUTH_POINTS = 2

export interface FiadaGain { why: 'enganou' | 'achou' | 'sabia'; points: number }

/** De onde veio cada ponto de uma pessoa numa palavra. */
export function gainsOf({ options }: Pick<FiadaRound, 'options'>, id: string): FiadaGain[] {
  const gains: FiadaGain[] = []
  for (const { truth, authorIds, voterIds } of options) {
    if (truth && authorIds.includes(id)) gains.push({ why: 'sabia', points: TRUTH_POINTS })
    if (truth && voterIds.includes(id)) gains.push({ why: 'achou', points: TRUTH_POINTS })
    if (!truth && authorIds.includes(id) && voterIds.length) gains.unshift({ why: 'enganou', points: voterIds.length })
  }
  return gains
}

/** O que fica no campo quando o texto passa do limite. Tecla a mais não entra.
 *  Texto colado entra até a última palavra inteira que couber. */
export function fitDraft(before: string, next: string): string {
  if (next.length <= MAX_TEXT) return next
  if (next.length <= before.length + 1 || !next.startsWith(before)) return before
  const cut = next.slice(0, MAX_TEXT + 1).lastIndexOf(' ')
  return next.slice(0, Math.max(cut, 0)).trimEnd() || before || next.slice(0, MAX_TEXT)
}

/** Tira o que quebra a tela dos outros: linha nova, caractere invisível,
 *  acento empilhado. Depois padroniza maiúscula e ponto final, porque o jeito
 *  de digitar entregaria quem escreveu e qual é a verdadeira. */
export function polish(raw: string): string {
  const clean = raw
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .replace(/[\p{C}\u2800\u3164]/gu, '')
    .replace(/(\p{M})\p{M}+/gu, '$1')
    .replace(/ {2,}/g, ' ')
    .trim()
    .replace(/[\s.;,]+$/, '')
  const calm = clean === clean.toUpperCase() ? clean.toLowerCase() : clean
  const [first = ''] = calm
  return first.toUpperCase() + calm.slice(first.length)
}

const FILLER = new Set((
  'a o as os um uma uns umas de do da dos das em no na nos nas num numa pra pro pras pros para por pelo pela e ou que com se '
  + 'ao aos seu sua seus suas quem e muito bem mais tipo coisa algo ato acao fazer ser ter alguem pessoa mesmo esta estar tem'
).split(' '))
const NEGATIVE = new Set(['nao', 'sem', 'nunca', 'nem', 'nada'])

/** Só as palavras que carregam sentido, no singular. */
function core(text: string): string[] {
  const all = normalize(text.replace(/[-/]/g, ' ')).split(' ').filter(Boolean)
  const kept = all.filter((w) => !FILLER.has(w))
  return [...new Set((kept.length ? kept : all).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)))]
}

/** Mesma palavra, perdoando uma letra trocada nas compridas. */
const sameWord = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 7 && a[0] === b[0] && editDistance(a, b) <= 1)
const shared = (a: string[], b: string[]) => a.filter((w) => b.some((o) => sameWord(w, o))).length
const denies = (words: string[]) => words.some((w) => NEGATIVE.has(w))

/** Duas definições que, lidas na votação, pareceriam a mesma. "Com medo" e
 *  "sem medo" não são. */
export function sameText(one: string, other: string): boolean {
  const a = core(one)
  const b = core(other)
  if (denies(a) !== denies(b)) return false
  const common = shared(a, b)
  return common / (a.length + b.length - common) >= 0.75
}

/** A pessoa escreveu a definição verdadeira, com as palavras dela? */
export function sameAsTruth(text: string, word: Pick<FiadaWord, 'definition' | 'near'>): boolean {
  if (sameText(text, word.definition)) return true
  const mine = core(text)
  return word.near.some((near) => {
    const key = core(near)
    // Jeito de uma palavra só tem que ser ela sozinha: "medo" não é "medo de altura".
    const spare = key.length > 1 ? 1 : 0
    return denies(mine) === denies(key) && shared(key, mine) === key.length && mine.length <= key.length + spare
  })
}
