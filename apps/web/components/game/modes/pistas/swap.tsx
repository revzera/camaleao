import './swap.css'
import type { CSSProperties } from 'react'
import { THEME_NAMES, ThemeArt, themeColor } from './card-art'
import type { PistasState } from '@/lib/game/modes/pistas'
import { Face, PowerStage, type PowerSceneProps } from './stage'
import { Vortex } from './shapes'

function TableCard({ pistas, className }: { pistas: PistasState; className: string }) {
  return (
    <span className={`swp-card ${className}`} style={{ background: themeColor(pistas.theme) } as CSSProperties}>
      <ThemeArt theme={pistas.theme} />
      <b>{THEME_NAMES[pistas.theme]}</b>
    </span>
  )
}

const BITS = [0, 1, 2, 3, 4, 5, 6, 7]

/** Trocar carta: o redemoinho engole a carta da mesa e cospe a nova. */
export function SwapScene({ person, mine, size, before, after }: PowerSceneProps & { before: PistasState; after: PistasState }) {
  return (
    <PowerStage name="swap" size={size} title="Carta nova!" note={mine ? 'Você trocou a carta da mesa' : `${person.nick} trocou a carta da mesa`}>
      <span className="swp-hole"><Vortex /></span>
      {BITS.map((i) => <i key={i} className="swp-bit" style={{ '--a': `${i * 45 + 12}deg`, '--d': `${i * 0.07}s` } as CSSProperties} />)}
      <TableCard pistas={before} className="is-old" />
      <TableCard pistas={after} className="is-new" />
      <Face person={person} size={Math.round(size * 0.44)} className="swp-who" />
    </PowerStage>
  )
}
