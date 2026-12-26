// Os desenhos dos globos (scripts/generate-pistas-cards.mjs) soltos, pra poder animar.
const TAU = Math.PI * 2
const points = (list: number[][]) => list.map((p) => p.map((v) => +v.toFixed(1)).join(' ')).join('L')
const poly = (list: number[][]) => `M${points(list)}Z`
const ring = (count: number, f: (i: number, angle: number) => number[]) => Array.from({ length: count }, (_, i) => f(i, (i / count) * TAU - Math.PI / 2))
const penta = (x: number, y: number, r: number, turn: number) => poly(ring(5, (_, t) => [x + Math.cos(t + turn) * r, y + Math.sin(t + turn) * r]))

const INK = '#160F2B'

/** Sorteio fixo: a cena é a mesma no servidor e em todo celular. */
export const chance = (i: number, salt: number) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x) }

const RAYS = ring(14, (_, t) => [t]).map(([t]) => `M0 0L${points([[Math.cos(t) * 100, Math.sin(t) * 100], [Math.cos(t + TAU / 28) * 100, Math.sin(t + TAU / 28) * 100]])}Z`).join('')
export const Rays = () => <svg className="pow-rays" viewBox="-70 -70 140 140" aria-hidden><path d={RAYS} /></svg>

const BALL_SEAMS = ring(5, (_, t) => [Math.cos(t + 0.15), Math.sin(t + 0.15)])
const BALL_BLACK = [penta(0, 0, 14, 0.15), ...BALL_SEAMS.map(([x, y]) => penta(x * 42, y * 42, 14, 0.15 + Math.PI))].join('')
const BALL_LINES = BALL_SEAMS.map(([x, y]) => `M${points([[x * 14, y * 14], [x * 30, y * 30]])}`).join('')
export function Ball({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-44 -44 88 88" aria-hidden>
      <clipPath id="pow-ball"><circle r="41" /></clipPath>
      <circle r="41" fill="#fff" />
      <path d={BALL_LINES} stroke={INK} strokeWidth="4" fill="none" />
      <path d={BALL_BLACK} fill={INK} clipPath="url(#pow-ball)" />
      <path d="M29 -29A41 41 0 1 1 -29 29A44 44 0 0 0 29 -29Z" fill={INK} fillOpacity=".18" />
      <circle r="41" fill="none" stroke={INK} strokeWidth="4" />
    </svg>
  )
}

/** Fogo com a base em (0,0), subindo. */
export function Flame({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-50 -120 100 124" aria-hidden>
      <path d="M-42 -30C-50 -62 -28 -72 -30 -98C-14 -88 -10 -76 -8 -66C0 -82 -2 -100 8 -118C20 -98 18 -82 24 -70C30 -76 30 -84 30 -92C46 -72 48 -50 42 -28C34 6 -34 6 -42 -30Z" fill="#D93A0B" />
      <path d="M-40 -30C-46 -56 -28 -68 -28 -88C-16 -78 -14 -66 -12 -54C-2 -70 -2 -86 6 -102C14 -84 10 -70 18 -58C24 -62 26 -68 28 -76C38 -62 40 -46 35 -28C28 0 -32 0 -40 -30Z" fill="#FF6A1F" />
      <path d="M-26 -22C-28 -42 -16 -48 -14 -62C-6 -54 -4 -46 -2 -38C6 -46 6 -56 8 -66C20 -50 28 -38 24 -20C18 0 -22 0 -26 -22Z" fill="#FFD23F" />
    </svg>
  )
}

export function Bolt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-38 -66 78 132" aria-hidden>
      <path d="M18 -62L-34 10H-4L-20 62L36 -14H5L28 -62Z" fill="#FF9E1F" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M17 -60L-30 8H0L-14 46L29 -12H0L23 -60Z" fill="#FFF27A" />
    </svg>
  )
}

/** O raio caindo do céu, com a ponta no pé do quadro. */
export function Strike({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 150" aria-hidden>
      <path d="M22 -60H52L44 26H58L42 74H54L26 150L30 98H14L24 46H8Z" fill="#FF9E1F" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M25 -60H46L36 30H50L34 78H46L31 126L35 92H20L31 40H15Z" fill="#FFF27A" />
    </svg>
  )
}

/** Moeda ou etiqueta redonda com o número do poder. */
export function Coin({ text, className }: { text: string; className?: string }) {
  return (
    <svg className={className} viewBox="-32 -32 64 64" aria-hidden>
      <circle r="30" fill={INK} /><circle r="26" fill="#E08A00" /><circle cx="-1.500" cy="-2" r="24" fill="#FFD23F" />
      <text x="-1" y="10.500" textAnchor="middle" fontSize="31" fontWeight="800" fill="#7A3300" style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.05em' }}>{text}</text>
    </svg>
  )
}

/** Estouro de gibi. */
const POW = poly(ring(28, (i, t) => { const r = i % 2 ? 34 + chance(i, 3) * 6 : 58 + chance(i, 4) * 32; return [Math.cos(t) * r, Math.sin(t) * r] }))
export const Burst = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="-92 -92 184 184" aria-hidden><path d={POW} fill="#FFD23F" /><path d={POW} fill="#fff" transform="scale(.7)" /></svg>
)

const spiral = (turn: number, thick: number) => {
  const edge = (side: number) => Array.from({ length: 48 }, (_, i) => {
    const t = i / 47
    const r = 96 * (1 - t) ** 1.15 + 3 + side * thick * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.02))
    const a = turn + t * 5.4
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
  return poly([...edge(1), ...edge(-1).reverse()])
}
const ARMS = (['#FFD23F', '#12A896', '#FF8A2B', '#8FF0DC'] as const).map((color, i) => ({ color, d: spiral((i / 4) * TAU, 14), shade: spiral((i / 4) * TAU + 0.16, 14) }))
export const Vortex = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="-110 -110 220 220" aria-hidden>
    <circle r="101" fill="#033B35" />
    {ARMS.map((a) => <path key={a.color} d={a.shade} fill={INK} fillOpacity=".45" />)}
    {ARMS.map((a) => <path key={a.color} d={a.d} fill={a.color} />)}
    <circle r="11" fill="#022B27" />
  </svg>
)

/** Buraco de fechadura em % da caixa, pra usar em `clip-path`. */
export const KEYHOLE = `polygon(${[
  ...Array.from({ length: 31 }, (_, i) => { const a = Math.PI * (0.70 + (i / 30) * 1.6); return [50 + Math.cos(a) * 36, 37 + Math.sin(a) * 36] }),
  [84, 100], [16, 100],
].map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(',')})`

/** O olho do globo, com a pálpebra e a íris soltas. */
export function Eye({ className }: { className?: string }) {
  const almond = 'M-75 0C-51 -52 51 -52 75 0C51 52 -51 52 -75 0Z'
  return (
    <svg className={`pek-eye ${className ?? ''}`} viewBox="-92 -92 184 160" aria-hidden>
      <g className="pek-lashes">{[-2, -1, 0, 1, 2].map((i) => <path key={i} d="M-7 -46Q0 -72 0 -84Q0 -72 7 -46Z" fill={i % 2 ? '#E58F00' : '#FFD23F'} transform={`rotate(${i * 25})`} />)}</g>
      <clipPath id="pek-almond"><path d={almond} /></clipPath>
      <path d={almond} fill="#CDBDF0" />
      <g clipPath="url(#pek-almond)">
        <path d={almond} fill="#fff" transform="translate(0 6)" />
        <g className="pek-iris">
          <circle r="35" fill="#119A5B" /><circle cx="-3" cy="-2" r="31" fill="#3FE08F" />
          <circle r="21" fill={INK} />
          <path d="M0 -13a8.500 8.500 0 0 1 4.500 15.500L8 14H-8L-4.500 2.500A8.500 8.500 0 0 1 0 -13Z" fill="#FFD23F" />
          <circle cx="-13" cy="-15" r="7" fill="#fff" />
        </g>
        <g className="pek-lid"><path d="M-90 -70H90V24Q0 88 -90 24Z" fill="#6B35C4" /><path d="M-90 -70H90V14Q0 76 -90 14Z" fill="#9A63EE" /></g>
      </g>
      <path d={almond} fill="none" stroke="#6B35C4" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  )
}

/** Faísca em volta de uma caixa: dois traços que se alternam. */
const zig = (salt: number) => {
  const top = Array.from({ length: 13 }, (_, i) => [2 + i * 8, 4 + chance(i, salt) * 9])
  const low = Array.from({ length: 13 }, (_, i) => [98 - i * 8, 96 - chance(i, salt + 1) * 9])
  return `M${points(top)}M${points(low)}`
}
const ZIGS = [zig(11), zig(23)]
const RINGS = [31, 47].map((salt) => [0, 1, 2].map((part) => `M${points(Array.from({ length: 9 }, (_, i) => {
  const a = ((part + (salt % 2) * 0.2) / 3) * TAU + (i / 9) * 1.75 + chance(salt, part)
  const r = 44 + chance(i, salt + part) * 7
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]
}))}`).join(''))
export const Sparks = ({ round = false, className = '' }: { round?: boolean; className?: string }) => (
  <svg className={`pow-sparks ${round ? 'is-round' : ''} ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
    {(round ? RINGS : ZIGS).map((d, i) => <g key={i}><path d={d} /><path d={d} /></g>)}
  </svg>
)
