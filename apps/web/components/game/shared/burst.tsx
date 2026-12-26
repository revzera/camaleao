import './burst.css'
import type { CSSProperties, ReactNode } from 'react'

const star = (spikes: number, inner: number) => Array.from({ length: spikes * 2 }, (_, i) => {
  const a = (Math.PI * i) / spikes - Math.PI / 2
  // Pontas de tamanhos diferentes: impacto desenhado à mão, não estrela de xerife.
  const r = i % 2 ? inner : 94 - ((i * 7) % 5) * 5
  return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`
}).join(' ')
const OUTER = star(12, 60)
const INNER = star(12, 36)

/** Estrela de pancada, atrás de quem bateu. `delay` é o instante do impacto, em ms. */
export function Burst({ size, delay = 0, color = '#fff', style, children }: { size: number | string; delay?: number; color?: string; style?: CSSProperties; /** Um grito curto dentro da estrela. */ children?: ReactNode }) {
  return (
    <span className="burst" aria-hidden style={{ width: size, '--at': `${delay}ms`, ...style } as CSSProperties}>
      <svg viewBox="0 0 200 200">
        <polygon points={OUTER} fill={color} stroke="#141414" strokeWidth="7" strokeLinejoin="round" />
        <polygon points={INNER} fill="#141414" fillOpacity=".14" />
      </svg>
      {children && <b>{children}</b>}
    </span>
  )
}
