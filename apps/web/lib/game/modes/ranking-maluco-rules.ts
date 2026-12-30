// As contas do Ranking Maluco, sem servidor: a tela também usa.
import { slugId } from '../content/draw'

/** Quantas coisas entram na ordem. */
export const RANK_SIZE = 5
export const RANK_TEXT_MAX = 36
/** Quem crava as cinco leva isto além dos cinco. */
export const FULL_BONUS = 2
export const FULL_POINTS = RANK_SIZE + FULL_BONUS

/** Em cada posição, se bateu. */
export const hitsOf = (right: number[], guess: number[]): boolean[] => right.map((item, i) => guess[i] === item)

export function rankPoints(right: number[], guess: number[]): number {
  const hits = hitsOf(right, guess).filter(Boolean).length
  return hits === RANK_SIZE ? FULL_POINTS : hits
}

/** Uma ordem vale quando usa cada coisa uma vez só. */
export function isOrder(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === RANK_SIZE && Array.from({ length: RANK_SIZE }, (_, i) => i).every((i) => value.includes(i))
}

export interface RankItem {
  text: string
  /** Quem escreveu. Só aparece na revelação. */
  authorId?: string
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** As cinco da rodada: primeiro o que a galera escreveu, e o que faltar vem pronto. */
export function pickItems(written: Record<string, string>, ready: readonly string[], random: () => number = Math.random): RankItem[] {
  const seen = new Set<string>()
  const candidates: RankItem[] = [
    ...shuffle(Object.entries(written), random).map(([authorId, text]) => ({ text, authorId })),
    ...shuffle(ready, random).map((text) => ({ text })),
  ]
  const five = candidates.filter(({ text }) => {
    // Só emoji não vira letra nenhuma: compara o texto como está.
    const key = slugId(text) || text
    return !seen.has(key) && !!seen.add(key)
  }).slice(0, RANK_SIZE)
  // Embaralha de novo: a posição não pode contar quem escreveu.
  return shuffle(five, random)
}

export const RANK_STYLES = {
  misto: { name: 'Misturado', desc: 'Uma rodada com cartas prontas, a outra com o que vocês escreverem.' },
  prontas: { name: 'Cartas prontas', desc: 'As cinco coisas vêm do jogo. É o mais rápido.' },
  escritas: { name: 'A galera escreve', desc: 'Toda rodada, cada um escreve uma coisa pra entrar na ordem.' },
} as const
export type RankStyle = keyof typeof RANK_STYLES
export const rankStyleOf = (value: unknown): RankStyle => (value === 'prontas' || value === 'escritas' ? value : 'misto')
export const writesOn = (style: RankStyle, round: number) => style === 'escritas' || (style === 'misto' && round % 2 === 0)

/** A pergunta com o apelido. Sem apelido, fala com a própria pessoa. */
export const askAbout = (text: string, nick: string | null) => text.split('{nome}').join(nick ?? 'você')
