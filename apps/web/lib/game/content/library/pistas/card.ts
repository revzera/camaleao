export const PISTAS_THEMES = {
  personalidade: 'Personalidade',
  lugar: 'Lugar',
  objeto: 'Objeto',
  historia: 'Acontecimento histórico',
  tela: 'Filme ou série',
  comida: 'Comida',
} as const
export type PistasTheme = keyof typeof PISTAS_THEMES

export interface PistasClue {
  text: string
  level: 'dificil' | 'media' | 'facil'
  /** Página onde o fato foi conferido. */
  source: string
}

export interface PistasCard {
  id: string
  theme: PistasTheme
  answer: string
  /** Outros nomes que valem como resposta. */
  aliases: string[]
  clues: PistasClue[]
}

const LEVELS = { D: 'dificil', M: 'media', F: 'facil' } as const

/**
 * Uma linha por pista: nível (D, M ou F), número da fonte e o texto.
 * Ex.: `D0 Tenho um dia oficial no Japão: 9 de maio.`
 */
export function card(
  id: string, theme: PistasTheme, answer: string, aliases: string[], sources: string[], clues: string,
): PistasCard {
  return {
    id, theme, answer, aliases,
    clues: clues.trim().split('\n').map((line) => {
      const m = /^\s*([DMF])(\d+) (.+?)\s*$/.exec(line)
      if (!m || !sources[Number(m[2])]) throw new Error(`Pista mal escrita em ${id}: ${line}`)
      return { level: LEVELS[m[1] as keyof typeof LEVELS], source: sources[Number(m[2])], text: m[3] }
    }),
  }
}
