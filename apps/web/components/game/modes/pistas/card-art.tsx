/* eslint-disable @next/next/no-img-element -- SVG nosso, já no tamanho certo */
import type { CSSProperties } from 'react'
import type { Power } from '@/lib/game/modes/pistas-rules'
import { PISTAS_THEMES, type PistasTheme } from '@/lib/game/content/library/pistas/card'
import { POWER_NAMES } from './power-names'

// Os desenhos saem de scripts/generate-pistas-cards.mjs.
const artUrl = (name: Power | PistasTheme) => `/cartas/pistas/${name}.svg`

/** Cor da faixa do nome, um tom abaixo do fundo do desenho. */
const PLATE: Record<Power, string> = { congela: '#0F3F9E', trocar: '#07594F', extra: '#A32A0C', secreta: '#31127A', dobro: '#8E0C3A' }

/** Carta de poder. Usa a moldura das cartas do app, então serve em qualquer tamanho. */
export function PowerCard({ power, className = '' }: { power: Power; className?: string }) {
  return (
    <span className={`onca-card pis-pcard ${className}`} style={{ '--plate': PLATE[power] } as CSSProperties}>
      <span className="onca-card-in">
        <img src={artUrl(power)} alt="" width={250} height={300} draggable={false} />
        <strong>{POWER_NAMES[power]}</strong>
      </span>
    </span>
  )
}

export { PISTAS_THEMES as THEME_NAMES }
const THEME_COLOR: Record<PistasTheme, string> = {
  personalidade: '#FF9BD2', lugar: '#7ADCE6', objeto: '#FFC845', historia: '#EBCB98', tela: '#C8AAFF', comida: '#FFA36C',
}
export const themeColor = (theme: PistasTheme) => THEME_COLOR[theme]

export function ThemeArt({ theme }: { theme: PistasTheme }) {
  return <img className="pis-theme-art" src={artUrl(theme)} alt="" width={200} height={200} draggable={false} />
}
