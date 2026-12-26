import type { CSSProperties, ReactNode } from 'react'
import { useFacePoints, type FacePoints } from '@/components/game/shared/face-points'
import './onca-show.css'

const INK = '#141414'
const HEART = 'M0 14C-20 0 -17 -15 -8 -15C-3 -15 0 -11 0 -8C0 -11 3 -15 8 -15C17 -15 20 0 0 14Z'
const at = ([x, y]: [number, number]) => `translate(${x} ${y})`

/** A fantasia que a onça usa na carta de cada tema, agora em quem levou. O
 *  rosto é um quadro de 100; o topo da cabeça fica perto do y 6. */
const COSTUMES: Record<string, (points: FacePoints) => ReactNode> = {
  falsidade: () => (
    <g className="onca-mask">
      <path d="M14 14C34 4 66 4 86 14C92 52 78 92 50 98C22 92 8 52 14 14Z" fill="#FBEFFF" />
      <path d="M26 42C30 32 42 32 46 42C40 38 32 38 26 42ZM54 42C58 32 70 32 74 42C68 38 60 38 54 42Z" fill={INK} />
      <path d="M26 60C38 68 62 68 74 60C72 82 60 88 50 88C40 88 28 82 26 60Z" fill="#8C3FBF" />
    </g>
  ),
  ego: ({ eyes }) => (
    <>
      <g className="onca-shades"><g transform={at(eyes)}><path d="M-34 -10H34L32 -5C30 9 24 14 15 14C7 14 4 6 2 -1H-2C-4 6 -7 14 -15 14C-24 14 -30 9 -32 -5Z" fill="#141414" stroke="#FFD23F" strokeWidth="3" /><path d="M-25 -4L-17 9M-18 -4L-13 4M9 -4L17 9M16 -4L21 4" stroke="#fff" strokeWidth="2.600" /></g></g>
      <g className="onca-pop" fill="#fff"><path d="M2 4L6 14L16 18L6 22L2 32L-2 22L-12 18L-2 14Z" /><path d="M100 8L103 15L110 18L103 21L100 28L97 21L90 18L97 15Z" /></g>
    </>
  ),
  amor: () => (
    <g className="onca-drop">
      <g className="onca-heart-l"><path d="M50 8C22 -10 22 -38 38 -38C46 -38 50 -31 50 -27L43 -20L54 -13L45 -5Z" fill="#FF4F6D" /></g>
      <g className="onca-heart-r"><path d="M50 8C78 -10 78 -38 62 -38C54 -38 50 -31 50 -27L43 -20L54 -13L45 -5Z" fill="#FF4F6D" /></g>
    </g>
  ),
  dinheiro: ({ eyes }) => (
    <>
      <g className="onca-drop"><g transform="rotate(6 50 4)"><path d="M28 4L25 -40H75L72 4Z" fill="#1F2A26" /><path d="M27 -10H73L72 1H28Z" fill="#E9C767" /><path d="M8 4C30 -3 70 -3 92 4C95 11 90 13 84 12C62 7 38 7 16 12C10 13 5 11 8 4Z" fill="#1F2A26" /></g></g>
      <g className="onca-pop"><g transform={at(eyes)}><circle cx="11" r="13" fill="#fff" fillOpacity=".35" stroke="#E9C767" strokeWidth="4.500" /><path d="M22 7C28 18 24 30 28 40" fill="none" stroke="#E9C767" strokeWidth="2.500" /></g></g>
    </>
  ),
  vergonha: () => (
    <g className="onca-drop">
      <path d="M10 -2L18 -12L26 -3L34 -13L42 -4L50 -13L58 -4L66 -13L74 -3L82 -12L90 -2L95 90H5Z" fill="#D9A86C" />
      <path d="M20 8L16 82M80 8L84 82" fill="none" strokeWidth="1.500" opacity=".5" />
      <g className="onca-blink"><ellipse cx="33" cy="42" rx="12" ry="13" fill="#fff" /><ellipse cx="67" cy="42" rx="12" ry="13" fill="#fff" /><g className="onca-peek" fill={INK} stroke="none"><circle cx="33" cy="44" r="5.500" /><circle cx="67" cy="44" r="5.500" /></g></g>
      <path d="M36 70C41 63 46 63 50 68C54 73 59 73 64 66" fill="none" strokeWidth="4" />
      <path d="M14 62L20 57M20 66L26 61M74 61L80 66M80 57L86 62" stroke="#E8413C" strokeWidth="3.500" />
    </g>
  ),
  trabalho: ({ eyes }) => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} className="onca-drop" style={{ animationDelay: `calc(var(--dress) + ${i * 0.13}s)` }}>
          <g transform={`translate(${[0, 4, -3][i]} ${2 - i * 13}) rotate(${[-2, 3, -4][i]} 50 0)`}><path d="M16 -10H84V3H16Z" fill={['#F7F0DF', '#7FB2E8', '#F7F0DF'][i]} /><path d="M24 -3.500H62" fill="none" strokeWidth="2" /></g>
        </g>
      ))}
      <g className="onca-pop"><g transform={at(eyes)} fill="#fff" fillOpacity=".3" strokeWidth="3.800"><rect x="-23" y="-9" width="20" height="18" rx="4" /><rect x="3" y="-9" width="20" height="18" rx="4" /><path d="M-3 -2H3" /></g></g>
      <path className="onca-sweat" d="M8 26C2 36 3 42 8 42C13 42 14 36 8 26Z" fill="#8ED8F8" />
    </>
  ),
  festa: ({ mouth: [x, y] }) => (
    <>
      <g className="onca-drop"><g transform="rotate(-12 50 6)"><path d="M26 10L50 -44L74 10C58 5 42 5 26 10Z" fill="#7B3FD0" /><path d="M34 -7L63 -15M41 -23L56 -28" stroke="#FFD23F" strokeWidth="5" /><circle cx="50" cy="-45" r="7" fill="#FFD23F" /></g></g>
      {/* Língua de sogra: a tira estica e o rolinho da ponta diminui. */}
      <g transform={`translate(${x} ${y}) rotate(-8)`}>
        <g className="onca-strip"><path d="M8 -4H48V3H8Z" fill="#fff" /><path d="M12 -4H18V3H12ZM24 -4H30V3H24ZM36 -4H42V3H36Z" fill="#2FB8A6" stroke="none" /><path d="M8 -4H48V3H8Z" fill="none" /></g>
        <g className="onca-curl"><circle cx="48" cy="-8" r="11" fill="#fff" /><path d="M48 3C40 3 37 -3 37 -8C37 -15 42 -19 48 -19" fill="#2FB8A6" stroke="none" /><circle cx="48" cy="-8" r="11" fill="none" /><path d="M54 -8C54 -14 44 -15 42.500 -9C41.500 -4 49 -2 50 -7" fill="none" /></g>
        <path d="M-2 -3L11 -6V5L-2 2Z" fill="#FFD23F" />
      </g>
    </>
  ),
  redes: () => (
    <>
      <g className="onca-drop"><path fillRule="evenodd" d="M6 -13H94C101 -13 106 -8 106 -1V103C106 110 101 114 94 114H6C-1 114 -6 110 -6 103V-1C-6 -8 -1 -13 6 -13ZM1 -4V104H99V-4Z" fill="#20242B" /><path d="M42 -8.500H58" stroke="#8BE0EE" strokeWidth="3" /></g>
      <g className="onca-pop"><g transform="translate(24 4) scale(.8)"><path d="M74 -36H116C121 -36 124 -33 124 -28V-10C124 -5 121 -2 116 -2H100L92 8V-2H74C69 -2 66 -5 66 -10V-28C66 -33 69 -36 74 -36Z" fill="#FF3B6B" /><path d={HEART} transform="translate(95 -18) scale(.8)" fill="#fff" stroke="none" /></g></g>
    </>
  ),
  caos: ({ eyes }) => (
    <>
      <g className="onca-pop"><path transform={at(eyes)} fillRule="evenodd" d="M-34 -9C-20 -14 -8 -12 0 -9C8 -12 20 -14 34 -9C34 6 22 13 8 8C3 6 -3 6 -8 8C-22 13 -34 6 -34 -9ZM-21 0A8 7 0 1 0 -5 0A8 7 0 1 0 -21 0M5 0A8 7 0 1 0 21 0A8 7 0 1 0 5 0" fill="#1C1614" /></g>
      <g className="onca-fire">
        <path d="M24 14C10 0 20 -14 26 -20C28 -12 33 -10 36 -16C34 -30 42 -40 54 -48C52 -36 60 -32 64 -24C68 -26 69 -30 68 -34C82 -24 90 0 76 14C60 6 40 6 24 14Z" fill="#FF5A2B" />
        <path d="M36 9C30 0 38 -8 44 -12C46 -20 50 -24 54 -28C54 -18 66 -10 65 9C54 6 46 6 36 9Z" fill="#FFD23F" strokeWidth="1.500" />
      </g>
    </>
  ),
  futuro: () => (
    <>
      <g className="onca-drop"><path d="M22 8C28 -12 36 -30 44 -40C52 -50 66 -50 80 -42C70 -40 66 -36 68 -28C70 -14 74 -4 78 8Z" fill="#3E56C8" /><path d="M-4 12C20 0 80 0 104 12C108 18 100 21 92 19C62 10 38 10 8 19C0 21 -8 18 -4 12Z" fill="#3E56C8" /><g fill="#FFD23F" strokeWidth="1.800"><path d="M42 -20L44.500 -13L52 -11L44.500 -8L42 -1L39.500 -8L32 -11L39.500 -13Z" /><path d="M60 -36L61.500 -31L66 -29L61.500 -27L60 -22L58.500 -27L54 -29L58.500 -31Z" /><path d="M64 -14A7 7 0 1 0 70 -3A8 8 0 0 1 64 -14Z" /></g></g>
      {/* A bola de cristal, no canto, longe do nome. */}
      <g className="onca-pop"><path d="M82 96H106L110 106H78Z" fill="#8A5A34" /><circle cx="94" cy="82" r="17" fill="#BFA8F5" /><path d="M84 78C86 72 91 70 95 70" fill="none" stroke="#fff" strokeWidth="4" /><path d="M97 80L99 85L104 87L99 89L97 94L95 89L90 87L95 85Z" fill="#fff" stroke="none" /></g>
    </>
  ),
  adulto: () => (
    <>
      <g className="onca-horn is-l"><path d="M16 20C-2 4 0 -18 12 -32C14 -14 26 -4 40 6Z" fill="#E8264F" /></g>
      <g className="onca-horn"><path d="M84 20C102 4 100 -18 88 -32C86 -14 74 -4 60 6Z" fill="#E8264F" /></g>
      <g className="onca-pop"><path d={HEART} transform="translate(106 40) rotate(14) scale(.9)" fill="#FF7BAE" /></g>
    </>
  ),
}

/** Quem levou a carta se veste do tema dela. Vai dentro da caixa do rosto. */
export function OncaCostume({ theme, person, still = false }: { theme: string; person: { nick: string; color: string }; still?: boolean }) {
  const points = useFacePoints(person)
  const draw = COSTUMES[theme]
  if (!draw) return null
  return (
    <svg className={`onca-costume ${still ? 'is-still' : ''}`} data-theme={theme} viewBox="0 0 100 100" aria-hidden stroke={INK} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round">
      {draw(points)}
    </svg>
  )
}

const SPOTS = [[62, 70, 20], [150, 96, -30], [84, 190, 60], [160, 214, 10], [96, 318, -20], [152, 366, 70], [88, 452, 20], [150, 500, -40], [96, 590, 50], [146, 650, 0]]

/** O braço da onça. A pata fica embaixo e o ombro sai da tela, por cima. */
export function OncaPaw({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={`onca-paw ${className}`} aria-hidden>
      <svg viewBox="0 0 240 900" stroke={INK} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round">
        <g fill="#fff"><path d="M30 838L34 892L58 850ZM88 862L98 900L116 864ZM136 864L148 900L162 860ZM190 846L210 888L214 832Z" /></g>
        <path d="M62 -10C52 260 56 520 44 700C10 724 4 790 18 824C28 850 56 856 74 846C84 872 112 874 124 854C138 876 166 872 174 848C194 856 220 846 226 818C236 784 226 722 194 700C184 520 188 260 178 -10Z" fill="#F4B53F" />
        <path d="M74 846C70 834 70 822 74 810M124 854C120 840 120 826 124 814M174 848C176 836 176 824 172 812" fill="none" />
        <g fill="none" strokeWidth="11">{SPOTS.map(([x, y, r], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M-20 -6A21 21 0 0 1 2 -21M12 -17A21 21 0 0 1 18 11M8 19A21 21 0 0 1 -19 9" />)}</g>
        <g fill={INK} stroke="none"><circle cx="72" cy="750" r="10" /><circle cx="122" cy="738" r="12" /><circle cx="172" cy="752" r="10" /></g>
      </svg>
      {children}
    </div>
  )
}

/** Quando a pata encosta (`onca-swipe`), já descontado o vento do som. */
export const CLAW_HIT_MS = 290

/** Votação unânime: a patada, os riscos na carta e o carimbo. `still` só mostra a marca. */
export function OncaSwipe({ still = false }: { still?: boolean }) {
  return (
    <div className={`onca-swipe ${still ? 'is-still' : ''}`}>
      <svg className="onca-scars" viewBox="0 0 330 462" aria-hidden fill={INK} stroke="#fff" strokeWidth="3" strokeLinejoin="round">
        <path d="M232 14C190 110 120 260 26 372C84 250 150 120 232 14Z" /><path d="M292 40C250 150 176 310 74 430C138 300 206 160 292 40Z" /><path d="M318 128C290 220 230 340 150 444C200 340 250 230 318 128Z" />
      </svg>
      <strong className="onca-stamp">Unanimidade!</strong>
      {!still && <OncaPaw className="is-swiping" />}
    </div>
  )
}

/** Curativo no rosto de quem levou a patada. */
export function OncaBandage({ still = false }: { still?: boolean }) {
  return (
    <svg className={`onca-bandage ${still ? 'is-still' : ''}`} viewBox="0 0 40 40" aria-hidden stroke={INK} strokeWidth="2.200" fill="#F6CFA6">
      <rect x="2" y="14" width="36" height="12" rx="6" transform="rotate(38 20 20)" /><rect x="2" y="14" width="36" height="12" rx="6" transform="rotate(-38 20 20)" />
    </svg>
  )
}

function CrownArt() {
  return (
    <svg viewBox="0 0 100 70" aria-hidden stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path d="M12 64L4 14L30 34L50 4L70 34L96 14L88 64C64 57 36 57 12 64Z" fill="#F4B53F" /><circle cx="50" cy="42" r="6" fill="#EA5A41" />
    </svg>
  )
}

/** Sorteio fixo: o papel picado é o mesmo no servidor e na TV. */
const chance = (i: number, salt: number) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x) }
const PAPERS = Array.from({ length: 44 }, (_, i) => ({
  '--x': `${Math.round((chance(i, 1) * 2 - 1) * 345)}px`, '--y': `${Math.round(-60 - chance(i, 2) * 230)}px`, '--r': `${Math.round(chance(i, 3) * 900 - 450)}deg`,
  background: ['#F4B53F', '#EA5A41', '#FFFFFF', '#141414'][i % 4], width: `${10 + Math.round(chance(i, 4) * 8)}px`,
}) as CSSProperties)

/** Papel picado que sai de trás de quem ganhou e não chega no placar. */
export const OncaPapers = () => <div className="onca-papers" aria-hidden>{PAPERS.map((style, i) => <i key={i} style={style} />)}</div>

/** A própria onça põe a coroa na cabeça de quem venceu. */
export function OncaCrown({ still = false }: { still?: boolean }) {
  return (
    <>
      {!still && <OncaPaw className="is-crowning" />}
      <span className={`onca-crown ${still ? 'is-still' : ''}`}><CrownArt /></span>
    </>
  )
}
