import type { CSSProperties } from 'react'
import { PISTAS_THEMES } from '@/lib/game/content/library/pistas/card'
import type { PistasState } from '@/lib/game/modes/pistas'
import { CLUES_PER_CARD } from '@/lib/game/modes/pistas-rules'
import { ThemeArt, themeColor } from './card-art'

export const themeName = (theme: PistasState['theme']) => PISTAS_THEMES[theme]

/** A carta da mesa. Só estado público e nenhum botão: serve igual numa TV. */
export function PistasCardScene({ pistas }: { pistas: PistasState }) {
  const { clues, answer } = pistas
  const latest = clues.at(-1)
  const older = clues.slice(0, -1).reverse()
  const color = themeColor(pistas.theme)
  return (
    <section className={`pis-card ${latest ? '' : 'is-fresh'}`} style={{ '--card': color, '--onca-bg': color } as CSSProperties} aria-label="Carta da mesa">
      <p className="pis-card-top">
        <ThemeArt theme={pistas.theme} />
        <strong>{themeName(pistas.theme)}</strong>
        <span>{clues.length ? `${clues.length}/${CLUES_PER_CARD} pistas` : `Carta ${pistas.cardNumber}`}</span>
      </p>
      {answer && <h2 className="pis-answer">{answer}</h2>}
      {latest ? (
        <p key={latest.spot} className="pis-latest" aria-live="polite"><b>{latest.spot + 1}</b><span>{latest.text}</span></p>
      ) : (
        <p className="pis-latest pis-latest--none">Nenhuma pista aberta ainda.</p>
      )}
      {older.length > 0 && (
        <ol className="pis-clues">
          {older.map((c) => <li key={c.spot}><b>{c.spot + 1}</b><span>{c.text}</span></li>)}
        </ol>
      )}
    </section>
  )
}
