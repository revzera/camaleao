import type { OncaAward } from '@/components/game/game-types'

// Fora dos arquivos de tela porque a TV simples monta a página no servidor.
export const AWARDS: Record<OncaAward['id'], { name: string; why: (a: OncaAward, target?: string) => string }> = {
  narcisista:  { name: 'Narcisista', why: (a) => `Votou no próprio nome ${times(a.count)}` },
  perseguidor: { name: 'Perseguidor', why: (a, target) => `Votou ${times(a.count)} em ${target ?? 'uma pessoa só'}` },
  maria:       { name: 'Maria vai com as outras', why: (a) => `Foi com a maioria ${times(a.count)}` },
  'do-contra': { name: 'Do contra', why: (a) => `Deu um voto que ninguém mais deu ${times(a.count)}` },
  santinho:    { name: 'Santinho', why: (a) => (a.count === 0 ? 'Não recebeu nenhum voto' : `Só recebeu ${a.count} ${a.count === 1 ? 'voto' : 'votos'}`) },
  indeciso:    { name: 'Indeciso', why: (a) => `Trocou de voto ${times(a.count)}` },
}

function times(n: number) {
  return n === 1 ? '1 vez' : `${n} vezes`
}

/** Meias cartas em texto: 3 vira 1½. */
export function formatCards(halves: number): string {
  const whole = Math.floor(halves / 2)
  if (halves % 2 === 0) return String(whole)
  return whole === 0 ? '½' : `${whole}½`
}
