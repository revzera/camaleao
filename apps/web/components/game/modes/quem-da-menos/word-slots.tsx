import type { CSSProperties } from 'react'
import { LEILAO_TEAMS, LEILAO_WORDS, type LeilaoResult } from '@/lib/game/modes/quem-da-menos-rules'

export const teamStyle = (side: 0 | 1) => ({ '--team': LEILAO_TEAMS[side].color }) as CSSProperties

/** As 7 palavras: as jogadas na cor de quem ganhou. Sem `words` (pivô e TV), as outras ficam fechadas. */
export function WordSlots({ words, history, now }: { words: string[] | null; history: LeilaoResult[]; now: number | null }) {
  return (
    <ol className="lei-slots" aria-label="As 7 palavras da partida">
      {Array.from({ length: LEILAO_WORDS }, (_, i) => {
        const done = history[i]
        const text = done?.word ?? words?.[i]
        return (
          <li key={i} className={`${done ? 'is-done' : ''} ${i === now ? 'is-now' : ''} ${text ? '' : 'is-shut'}`} style={done && teamStyle(done.won)}>
            {text ?? <><span aria-hidden>?</span><span className="sr-only">Palavra {i + 1}, fechada</span></>}
            {done && <span className="sr-only">, ponto do time {LEILAO_TEAMS[done.won].name}</span>}
          </li>
        )
      })}
    </ol>
  )
}

/** Uma bolinha por dica: as gastas apagam, a da vez pula. */
export function CluePips({ clue, of }: { clue: number; of: number }) {
  return (
    <div className="lei-pips" role="img" aria-label={`Dica ${clue} de ${of}`}>
      {Array.from({ length: of }, (_, i) => <i key={i} className={i + 1 < clue ? 'is-spent' : i + 1 === clue ? 'is-now' : undefined}>{i + 1}</i>)}
    </div>
  )
}
