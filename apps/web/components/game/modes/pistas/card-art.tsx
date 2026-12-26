import type { CSSProperties, ReactNode } from 'react'
import type { Power } from '@/lib/game/modes/pistas-rules'
import type { PistasTheme } from '@/lib/game/content/library/pistas/card'
import { POWER_NAMES } from './power-names'

// Duas cores por desenho: o traço é currentColor e o fundo é --onca-bg, como nas
// cartas do Amigo da Onça. Tudo em 200x200.
const BG = 'var(--onca-bg)'
const LINE = 'currentColor'

function Art({ children, className }: { children: ReactNode; className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" stroke={LINE} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {children}
    </svg>
  )
}

const FLAKE = <path d="M0 -20V20M-17 -10L17 10M-17 10L17 -10" strokeWidth="6" />

const POWERS: Record<Power, { bg: string; line: string; text: string; art: ReactNode }> = {
  // Duas cartas trocando de lugar no ar.
  trocar: {
    bg: '#0E5C63', line: '#8FF0DC', text: '#F0FFFB',
    art: (
      <>
        <g transform="rotate(-16 72 104)"><rect x="34" y="52" width="76" height="106" rx="12" fill={BG} /><path d="M54 80H90M54 98H82" /></g>
        <g transform="rotate(14 128 96)"><rect x="90" y="42" width="76" height="106" rx="12" fill={LINE} /><path d="M116 78C118 62 144 64 142 82C141 93 128 92 128 106" stroke={BG} strokeWidth="9" /><circle cx="128" cy="123" r="5.5" fill={BG} stroke="none" /></g>
        <path d="M30 40C48 16 84 10 108 20M108 20L92 8M108 20L94 32M172 160C154 186 116 192 92 182M92 182L108 194M92 182L106 170" />
      </>
    ),
  },
  // Balão de fala dobrado: fala de novo.
  extra: {
    bg: '#E4602B', line: '#2B1035', text: '#22092B',
    art: (
      <>
        <path d="M84 24H160C174 24 182 32 182 46V86C182 100 174 108 160 108" />
        <path d="M34 50H136C150 50 158 58 158 72V124C158 138 150 146 136 146H86L54 176V146H34C22 146 14 138 14 124V72C14 58 22 50 34 50Z" fill={BG} />
        <path d="M86 74V122M62 98H110" strokeWidth="15" />
      </>
    ),
  },
  // Olho espiando pela fechadura.
  secreta: {
    bg: '#43205E', line: '#E3B3F0', text: '#FBEFFF',
    art: (
      <>
        <path d="M100 14C140 14 168 42 168 78C168 102 156 120 138 132L156 178C158 184 154 188 148 188H52C46 188 42 184 44 178L62 132C44 120 32 102 32 78C32 42 60 14 100 14Z" fill={LINE} />
        <path d="M46 80C66 48 134 48 154 80C134 112 66 112 46 80Z" fill={BG} stroke={BG} />
        <circle cx="108" cy="80" r="19" fill={LINE} stroke="none" /><circle cx="110" cy="80" r="9" fill={BG} stroke="none" />
        <path d="M66 50L58 38M100 42V28M134 50L142 38" stroke={BG} />
      </>
    ),
  },
  // Balão de fala preso num bloco de gelo.
  congela: {
    bg: '#123A78', line: '#A9E6FF', text: '#F2FBFF',
    art: (
      <>
        <path d="M40 50L66 26H180V140L156 166" />
        <path d="M156 50L180 26" />
        <rect x="22" y="50" width="134" height="124" rx="10" fill={BG} />
        <path d="M54 80H124C132 80 136 84 136 92V122C136 130 132 134 124 134H92L72 152V134H54C46 134 42 130 42 122V92C42 84 46 80 54 80Z" fill={LINE} />
        <path d="M68 98L82 116M82 98L68 116M98 98L112 116M112 98L98 116" stroke={BG} strokeWidth="6" />
        <g transform="translate(168 96) scale(0.55)">{FLAKE}</g><g transform="translate(112 38) scale(0.45)">{FLAKE}</g>
      </>
    ),
  },
  // Raio partindo a carta em 2x.
  dobro: {
    bg: '#EDB63F', line: '#3A2208', text: '#2A1805',
    art: (
      <>
        <path d="M118 8L40 112H92L74 192L162 78H108Z" fill={LINE} />
        <path d="M24 44L40 54M14 82H32M176 122L160 112M188 156L166 148M166 30L152 42" />
      </>
    ),
  },
}

/** Carta de poder. Usa a moldura das cartas do app, então serve em qualquer tamanho. */
export function PowerCard({ power, className = '' }: { power: Power; className?: string }) {
  const { bg, line, text, art } = POWERS[power]
  return (
    <span className={`onca-card pis-pcard ${className}`} style={{ '--onca-bg': bg, '--onca-line': line, '--onca-text': text } as CSSProperties}>
      <span className="onca-card-in">
        <Art className="pis-pcard-art">{art}</Art>
        <strong>{POWER_NAMES[power]}</strong>
      </span>
    </span>
  )
}

/** Cor e desenho de cada tema da carta de pistas. */
const THEME_ART: Record<PistasTheme, { bg: string; art: ReactNode }> = {
  personalidade: {
    bg: '#FF9BD2',
    art: <><path d="M34 186C36 142 64 124 100 124S164 142 166 186" fill={LINE} /><path d="M58 72C58 40 74 22 100 22S142 40 142 72S124 128 100 128S58 104 58 72Z" fill={BG} /><path d="M52 72H92C92 94 84 100 72 100S52 92 52 72ZM108 72H148C148 92 140 100 128 100S108 94 108 72Z" fill={LINE} /><path d="M86 112C94 118 106 118 114 112" strokeWidth="6" /></>,
  },
  lugar: {
    bg: '#7ADCE6',
    art: <><path d="M14 168L70 140L130 168L186 140V186H14Z" fill={LINE} /><path d="M100 160C66 118 50 96 50 68C50 38 72 16 100 16S150 38 150 68C150 96 134 118 100 160Z" fill={BG} /><circle cx="100" cy="68" r="21" fill={LINE} /></>,
  },
  objeto: {
    bg: '#FFC845',
    art: <><path d="M100 90L176 58V146L100 184L24 146V58Z" fill={BG} /><path d="M100 90V184L176 146V58Z" fill={LINE} /><path d="M24 58L100 90L176 58L148 34M24 58L52 34" /><path d="M82 34C82 14 116 10 118 30C119 43 100 42 100 58" strokeWidth="9" /><circle cx="100" cy="74" r="4" fill={LINE} strokeWidth="3" /></>,
  },
  historia: {
    bg: '#EBCB98',
    art: <><path d="M22 70L100 20L178 70Z" fill={LINE} /><path d="M44 82V150M81 82V150M119 82V150M156 82V150" strokeWidth="16" strokeLinecap="butt" /><path d="M26 160H174M14 182H186" strokeWidth="12" /></>,
  },
  tela: {
    bg: '#C8AAFF',
    art: <><rect x="20" y="82" width="160" height="100" rx="10" fill={BG} /><path d="M18 78L26 44L172 18L180 50Z" fill={LINE} /><path d="M62 66L50 44M106 58L92 34M148 50L134 28" stroke={BG} strokeWidth="11" strokeLinecap="butt" /><path d="M86 108L126 132L86 156Z" fill={LINE} /></>,
  },
  comida: {
    bg: '#FFA36C',
    art: <><path d="M24 108C24 158 58 180 100 180S176 158 176 108Z" fill={LINE} /><path d="M12 106H188" strokeWidth="12" /><path d="M66 82C52 66 80 56 66 36M100 82C86 66 114 56 100 30M134 82C120 66 148 56 134 36" /></>,
  },
}

export const themeColor = (theme: PistasTheme) => THEME_ART[theme].bg

export function ThemeArt({ theme }: { theme: PistasTheme }) {
  return <Art className="pis-theme-art">{THEME_ART[theme].art}</Art>
}
