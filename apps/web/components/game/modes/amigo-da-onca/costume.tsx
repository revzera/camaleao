import type { ReactNode } from 'react'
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
  ego: () => (
    <>
      <g className="onca-drop"><g transform="rotate(-7 50 4)"><path d="M22 10L16 -26L36 -10L50 -36L64 -10L84 -26L78 10C62 4 38 4 22 10Z" fill="#FFD23F" /><circle cx="50" cy="-10" r="4.500" fill="#E8413C" /></g></g>
      <g className="onca-pop" fill="#fff"><path d="M4 -16L8 -6L18 -2L8 2L4 12L0 2L-10 -2L0 -6Z" /><path d="M100 8L103 15L110 18L103 21L100 28L97 21L90 18L97 15Z" /></g>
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
      {/* Língua de sogra: enrola e desenrola pra fora do círculo. */}
      <g transform={`translate(${x} ${y})`}><g className="onca-blower"><path d="M0 -4L12 -6H52C62 -6 62 6 52 6H12L0 4Z" fill="#FF5A5F" /><path d="M20 -6V6M30 -6V6M40 -6V6" stroke="#FFD23F" strokeWidth="4" /></g></g>
    </>
  ),
  redes: () => (
    <>
      <g className="onca-drop"><path fillRule="evenodd" d="M2 -22H98C106 -22 112 -16 112 -8V106C112 114 106 120 98 120H2C-6 120 -12 114 -12 106V-8C-12 -16 -6 -22 2 -22ZM-3 -8V106H103V-8Z" fill="#20242B" /><path d="M40 -15H60" stroke="#8BE0EE" strokeWidth="3" /></g>
      <g className="onca-pop"><path d="M74 -36H116C121 -36 124 -33 124 -28V-10C124 -5 121 -2 116 -2H100L92 8V-2H74C69 -2 66 -5 66 -10V-28C66 -33 69 -36 74 -36Z" fill="#FF3B6B" /><path d={HEART} transform="translate(95 -18) scale(.8)" fill="#fff" stroke="none" /></g>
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
      <g className="onca-drop"><path d="M6 24C-6 -12 24 -34 50 -34C76 -34 106 -12 94 24C68 10 32 10 6 24Z" fill="#3E6FD8" /><path d="M12 16C22 -6 38 -18 58 -33M88 16C78 -6 62 -18 42 -33" fill="none" /><path d="M50 -14L59 -1L50 14L41 -1Z" fill="#FFD23F" /></g>
      <g className="onca-pop" fill="#FFD23F"><path d="M108 -30A13 13 0 1 0 118 -8A15 15 0 0 1 108 -30Z" /><path d="M-6 -20L-3 -12L5 -9L-3 -6L-6 2L-9 -6L-17 -9L-9 -12Z" /></g>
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

/** A própria onça põe a coroa na cabeça de quem venceu. */
export function OncaCrown({ still = false }: { still?: boolean }) {
  return (
    <>
      {!still && <OncaPaw className="is-crowning" />}
      <span className={`onca-crown ${still ? 'is-still' : ''}`}><CrownArt /></span>
    </>
  )
}
