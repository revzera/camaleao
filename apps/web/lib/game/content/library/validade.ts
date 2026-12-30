/**
 * De quanto em quanto tempo um dado precisa ser conferido de novo.
 *
 * - `nunca`: fato fechado (ano, evento, medida física), opinião ou gosto. Não revisar.
 * - `mensal`: muda toda semana (ouvintes, seguidores, valor de mercado).
 * - `trimestral`: muda ao longo do ano (vendas, bilheteria em cartaz, elenco, ranking).
 * - `anual`: muda devagar (população, recorde, título, quem está em alta).
 *
 * Na dúvida entre dois prazos, use o mais curto. `pnpm conteudo` lista o que venceu.
 */
export type Validade = 'nunca' | 'mensal' | 'trimestral' | 'anual'

export const VALIDADE_MESES: Record<Exclude<Validade, 'nunca'>, number> = { mensal: 1, trimestral: 3, anual: 12 }

/** Dia (ISO) em que o dado vence, ou null se ele nunca precisa de revisão. */
export function venceEm(validade: Validade, verifiedAt: string): string | null {
  if (validade === 'nunca') return null
  const [year, month, day] = verifiedAt.split('-').map(Number)
  const months = month - 1 + VALIDADE_MESES[validade]
  const lastDay = new Date(Date.UTC(year, months + 1, 0)).getUTCDate()
  return new Date(Date.UTC(year, months, Math.min(day, lastDay))).toISOString().slice(0, 10)
}

export function venceu(validade: Validade, verifiedAt: string, hoje: string): boolean {
  const limite = venceEm(validade, verifiedAt)
  return limite !== null && limite <= hoje
}

/**
 * Modos sem número nem ranking: o conteúdo é pergunta de opinião, palavra,
 * situação ou personagem. Valem `nunca`, menos as exceções logo abaixo.
 */
export const CONTEUDO_FIXO = [
  'amigo-da-onca', 'conversa-fiada', 'hidden-name', 'na-medida', 'pistas', 'quem-da-menos', 'ranking-maluco', 'who-am-i', 'who-knows-you', 'word-hint',
] as const

/** Cartas do Pistas com alguma dica que o tempo pode desmentir. */
export const PISTAS_COM_VALIDADE: Record<string, { validade: Exclude<Validade, 'nunca'>; verifiedAt: string; porque: string }> = {
  neymar: { validade: 'anual', verifiedAt: '2026-12-23', porque: 'transferência mais cara do futebol' },
  'taylor-swift': { validade: 'anual', verifiedAt: '2026-12-23', porque: 'quantos Grammys de álbum do ano ganhou' },
  toquio: { validade: 'anual', verifiedAt: '2026-12-23', porque: 'cidade com mais estrelas Michelin e maior região metropolitana' },
}
