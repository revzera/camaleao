// Regras puras do Pistas: sem banco e sem estado. Ver docs/pistas.md.
import { fuzzyMatch, normalize } from '../content/library/fuzzy-match'
import type { PistasCard } from '../content/library/pistas/card'

export const POWERS = ['trocar', 'extra', 'secreta', 'congela', 'dobro'] as const
export type Power = (typeof POWERS)[number]
export const START_HAND = 2
export const MAX_HAND = 3
export const CLUES_PER_CARD = 10
export const PISTAS_GOALS = [30, 50, 70]

export type GuessRule = 'vez' | 'livre'
export type JudgeRule = 'mediador' | 'app'

/** O que vem marcado em cada tipo de sala, enquanto o host não escolher. */
export const defaultJudge = (sessionMode?: string | null): JudgeRule => (sessionMode === 'online' ? 'app' : 'mediador')

/** Pontos de quem acertou com `opened` pistas abertas. */
export const guesserPoints = (opened: number, doubled = false) =>
  Math.max(1, CLUES_PER_CARD - opened) * (doubled ? 2 : 1)

/** Pontos do mediador. `opened` null = ninguém acertou. */
export const mediatorPoints = (opened: number | null) =>
  opened === null ? 10 : Math.min(CLUES_PER_CARD - 1, opened)

export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(random() * (i + 1))
    ;[out[i], out[k]] = [out[k], out[i]]
  }
  return out
}

export const randomPower = (random: () => number = Math.random): Power => POWERS[Math.floor(random() * POWERS.length)]

/** Próxima pessoa da roda depois de `from` que está em `allowed`. */
export function nextInOrder(order: string[], from: string | null, allowed: string[]): string | null {
  const start = from ? order.indexOf(from) : -1
  for (let i = 1; i <= order.length; i++) {
    const id = order[(start + i + order.length) % order.length]
    if (allowed.includes(id)) return id
  }
  return null
}

const withoutArticle = (s: string) => normalize(s.replace(/-/g, ' ')).replace(/^(o|a|os|as|um|uma) (?=.)/, '')
const digits = (s: string) => (s.match(/\d+/g) ?? []).join(' ')

/**
 * O app confere o chute: perdoa acento, artigo e letra trocada. As respostas
 * das outras cartas entram na disputa, então quem escreveu o nome de outra
 * coisa parecida não leva. Número não tem erro de digitação: Apollo 12 não é
 * Apollo 11.
 */
export function isRightAnswer(guess: string, card: PistasCard, allCards: PistasCard[]): boolean {
  const input = withoutArticle(guess)
  if (!input) return false
  const names = (c: PistasCard) => [c.answer, ...c.aliases].map(withoutArticle)
  const mine = names(card).filter((n) => digits(n) === digits(input))
  if (mine.includes(input)) return true
  return fuzzyMatch(input, [
    { id: card.id, names: mine },
    ...allCards.filter((c) => c.id !== card.id).map((c) => ({ id: c.id, names: names(c) })),
  ]) === card.id
}
