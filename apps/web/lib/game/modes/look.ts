import type { CSSProperties } from 'react'

/** A cara de cada jogo: cor da mesa e cor da carta. Todo o resto da tela
 *  (painéis, textos, botões) é derivado dessas duas em globals.css. */
export const MODE_LOOKS: Record<string, { table: string; card: string }> = {
  'word-hint':      { table: '#17795B', card: '#BDF04B' },
  'hidden-name':    { table: '#A52F45', card: '#FFC3AE' },
  'top10-duvido':   { table: '#2F4CB3', card: '#FFD02B' },
  'quem-sabe-mais': { table: '#0E62A8', card: '#5CEAA4' },
  'who-knows-you':  { table: '#0C7488', card: '#FF9145' },
  'who-am-i':       { table: '#A34D1C', card: '#86DCFF' },
  'amigo-da-onca':  { table: '#70407F', card: '#FF5232' },
  'pistas':         { table: '#5B5A1E', card: '#FF9BD2' },
  'conversa-fiada': { table: '#96307C', card: '#FBE7B2' },
  'na-medida':      { table: '#A81C78', card: '#45E3D3' },
  'ranking-maluco': { table: '#5A3FA8', card: '#FFD84D' },
  'stop': { table: '#B3261E', card: '#FFE08A' },
  'quem-da-menos': { table: '#2B3A55', card: '#FFC145' },
}

export const DEFAULT_LOOK = MODE_LOOKS['word-hint']
export const lookOf = (modeId?: string | null) => MODE_LOOKS[modeId ?? ''] ?? DEFAULT_LOOK

/** Vai no mesmo elemento que tem `data-table`. */
export function tableStyle(modeId?: string | null): CSSProperties {
  const { table, card } = lookOf(modeId)
  return { '--table': table, '--card': card } as CSSProperties
}
