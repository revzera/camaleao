'use client'

import { useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent } from 'react'
import { HelpCircle, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ModeMeta } from '@/lib/game/modes/meta'

interface ModeCarouselProps {
  modes: ModeMeta[]
  selectedId: string
  onSelect: (mode: ModeMeta) => void
  icons?: Record<string, LucideIcon>
  disabled?: boolean
  /** Abre o tour ("como jogar") do modo — chamado ao tocar no selo do ícone. */
  onInfoClick?: (mode: ModeMeta) => void
}

function ModeCard({
  mode,
  index,
  selected,
  onSelect,
  onInfo,
  icon: Icon,
  disabled,
}: {
  mode: ModeMeta
  index: number
  selected: boolean
  onSelect: () => void
  onInfo?: () => void
  icon?: LucideIcon
  disabled?: boolean
}) {
  const on = selected
  const fullColor = `var(--color-${mode.color})`
  const mutedBg = `color-mix(in oklch, var(--color-${mode.color}) var(--mode-mix-pct, 16%), var(--color-paper) calc(100% - var(--mode-mix-pct, 16%)))`
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect()
    }
  }
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-pressed={on}
      aria-disabled={disabled}
      data-mode-id={mode.id}
      onKeyDown={onKeyDown}
      onClick={disabled ? undefined : onSelect}
      style={{
        position: 'relative', overflow: 'hidden',
        flex: '0 0 auto', width: 208, textAlign: 'left',
        cursor: disabled ? 'default' : 'pointer',
        display: 'flex', flexDirection: 'column',
        background: on ? fullColor : mutedBg, color: 'var(--color-ink)',
        border: '2.5px solid var(--color-ink)', borderRadius: 18,
        boxShadow: on ? '4px 4px 0 var(--color-shadow-ink)' : '2px 2px 0 var(--color-shadow-ink)',
        transform: on ? 'translate(-1px,-1px)' : 'translate(2px,2px)',
        padding: 15, transition: 'transform .16s ease, box-shadow .16s ease',
      }}
    >
      {/* símbolo em marca d'água — canto superior direito */}
      {Icon && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute', top: -16, right: -12, transform: 'rotate(-12deg)',
            opacity: on ? 0.26 : 0.15, pointerEvents: 'none',
          }}
        >
          <Icon size={104} color="var(--color-ink)" />
        </span>
      )}
      {/* trama halftone descendo do mesmo canto */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', opacity: on ? 0.45 : 0.18,
          backgroundImage: 'radial-gradient(circle, var(--color-ink) 1px, transparent 1.3px)',
          backgroundSize: '10px 10px',
          WebkitMaskImage: 'radial-gradient(ellipse 150px 150px at 100% 0%, black 0%, transparent 70%)',
          maskImage: 'radial-gradient(ellipse 150px 150px at 100% 0%, black 0%, transparent 70%)',
        }}
      />
      {/* selo do ícone — também é o botão "como jogar"; o badge de "?" no
          canto é o aviso permanente de que dá pra tocar aqui. */}
      <button
        type="button"
        aria-label={`Como jogar: ${mode.name}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          onInfo?.()
        }}
        style={{
          position: 'relative', width: 42, height: 42, borderRadius: 12,
          border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: on ? '2px 2px 0 var(--color-shadow-ink)' : 'none', marginBottom: 12, flexShrink: 0,
          cursor: 'pointer', padding: 0,
        }}
      >
        {Icon && <Icon size={20} color="var(--color-ink)" />}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute', top: -7, right: -7, width: 18, height: 18, borderRadius: 99,
            border: '2px solid var(--color-ink)', background: 'var(--color-marigold)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <HelpCircle size={11} color="var(--color-ink)" strokeWidth={3} />
        </span>
      </button>
      <div style={{ position: 'relative', opacity: on ? 1 : 0.6, transition: 'opacity .16s ease' }}>
        <Badge tone={on ? 'paper' : 'neutral'}>{`Modo ${index + 1}`}</Badge>
      </div>
      <div style={{
        position: 'relative', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18,
        letterSpacing: '-0.02em', marginTop: 8, lineHeight: 1.05,
        opacity: on ? 1 : 0.6, transition: 'opacity .16s ease',
      }}>
        {mode.name}
      </div>
      <div style={{
        position: 'relative', fontSize: 13, color: 'var(--color-ink)', marginTop: 5, lineHeight: 1.35, fontWeight: 500,
        opacity: on ? 0.85 : 0.45, transition: 'opacity .16s ease',
      }}>
        {mode.description}
      </div>
    </div>
  )
}

export function ModeCarousel({ modes, selectedId, onSelect, icons, disabled = false, onInfoClick }: ModeCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false })
  const [dragging, setDragging] = useState(false)

  // Arraste manual (scrollLeft via JS) só pra MOUSE — é o único jeito de dar
  // "clica e arrasta" num <div> com overflow-x, já que touch não precisa
  // disso: o navegador já rola horizontalmente sozinho, nativo, com inércia/
  // momentum de verdade. Interceptar touch aqui (como a versão anterior
  // fazia) trocava esse scroll suave por atualização síncrona via JS a cada
  // pointermove — exatamente o que deixava o carrossel travado no celular.
  //
  // Pro mouse, a seleção do card NÃO usa o click nativo: setPointerCapture
  // no container faz o navegador re-endereçar o evento click pra ele (não
  // pro card), então o onClick do card nunca dispara — decidimos no
  // pointerup, usando elementFromPoint pra achar o card sob o cursor. No
  // touch, é o oposto: nunca capturamos o ponteiro, então o onClick nativo
  // do card dispara normalmente no tap.
  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollRef.current
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { active: true, startX: e.clientX, startScrollLeft: el.scrollLeft, moved: false }
    setDragging(true)
    el.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollRef.current
    if (!el || !drag.current.active) return
    const dx = e.clientX - drag.current.startX
    if (Math.abs(dx) > 4) drag.current.moved = true
    el.scrollLeft = drag.current.startScrollLeft - dx
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollRef.current
    if (el && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    const wasTap = drag.current.active && !drag.current.moved
    drag.current.active = false
    setDragging(false)

    if (wasTap && !disabled) {
      const target = document.elementFromPoint(e.clientX, e.clientY)
      const cardEl = target instanceof Element ? target.closest('[data-mode-id]') : null
      const modeId = cardEl instanceof HTMLElement ? cardEl.dataset.modeId : undefined
      const mode = modeId ? modes.find((m) => m.id === modeId) : undefined
      if (mode) onSelect(mode)
    }
  }

  return (
    <div
      ref={scrollRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      style={{
        display: 'flex', gap: 12, overflowX: 'auto', margin: '0 -18px', padding: '2px 18px 8px',
        WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none',
        // touchAction: 'pan-x' — sem isso, touch-action fica 'auto' e o
        // navegador precisa "adivinhar" o eixo do gesto a cada toque; num
        // swipe levemente diagonal (quase sempre, na prática) ele às vezes
        // resolve pro eixo errado e o carrossel não rola naquele toque —
        // esse era o "às vezes falha" no mobile. 'pan-x' resolve o eixo de
        // cara: qualquer toque que comece no carrossel já rola horizontal,
        // sem ambiguidade. Troca-se a possibilidade de rolar a página
        // verticalmente A PARTIR de dentro do carrossel (aceitável — ele é
        // curto o bastante pra sempre ter página em volta) por consistência
        // no swipe horizontal, que é o gesto principal aqui.
        touchAction: 'pan-x',
        cursor: disabled ? 'default' : dragging ? 'grabbing' : 'grab',
        userSelect: dragging ? 'none' : undefined,
      }}
    >
      {modes.map((mode, i) => (
        <ModeCard
          key={mode.id}
          mode={mode}
          index={i}
          selected={mode.id === selectedId}
          onSelect={() => onSelect(mode)}
          onInfo={onInfoClick ? () => onInfoClick(mode) : undefined}
          icon={icons?.[mode.id]}
          disabled={disabled}
        />
      ))}
    </div>
  )
}
