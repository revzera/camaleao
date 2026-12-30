'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  maxHeight?: string
  /** Área fixa abaixo do conteúdo rolável — ex.: botão "Pronto". Sempre visível,
   *  nunca precisa rolar até o fim da lista pra alcançar (ver feedback do modo 3). */
  footer?: ReactNode
}

/** Quanto o teclado cobre do pé da página. No iPhone ele passa por cima sem encolher nada. */
function useKeyboardHeight(open: boolean): number {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const view = window.visualViewport
    if (!open || !view) return
    const measure = () => {
      const covered = window.innerHeight - view.height - view.offsetTop
      // Zoom com os dedos e barra do navegador também mexem na medida.
      setHeight(view.scale === 1 && covered > 120 ? Math.round(covered) : 0)
    }
    view.addEventListener('resize', measure)
    view.addEventListener('scroll', measure)
    return () => { view.removeEventListener('resize', measure); view.removeEventListener('scroll', measure); setHeight(0) }
  }, [open])
  return height
}

export function Sheet({ open, onClose, title, children, maxHeight = '72%', footer }: SheetProps) {
  // Trava o scroll do fundo enquanto o sheet está aberto — sem isso, no
  // celular, o gesto de rolar podia mover a página de trás em vez do sheet.
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  const keyboard = useKeyboardHeight(open)

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden={!open}
        style={{
          position: 'fixed', inset: 0, zIndex: 60,
          background: 'rgb(0 0 0 / 0.5)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.26s ease',
        }}
      />
      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        // Fechado continua no DOM pra animar; inert tira do foco e do leitor de tela.
        inert={!open}
        style={{
          position: 'fixed', left: 0, right: 0, bottom: keyboard, zIndex: 61,
          maxHeight: keyboard ? `calc(${maxHeight} - ${keyboard}px)` : maxHeight,
          background: 'var(--color-paper)',
          borderTop: 'var(--edge)',
          borderTopLeftRadius: 28, borderTopRightRadius: 28,
          display: 'flex', flexDirection: 'column',
          transform: open ? 'translateY(0)' : 'translateY(101%)',
          transition: 'transform 0.3s cubic-bezier(0.2,0,0.1,1)',
          overscrollBehavior: 'contain',
        }}
      >
        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 10, flexShrink: 0 }}>
          <div style={{ width: 44, height: 5, borderRadius: 99, background: 'var(--color-paper-3)' }} />
        </div>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px 8px', flexShrink: 0 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, letterSpacing: '-0.02em', color: 'var(--color-ink)' }}>
            {title}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="cml-icon-btn"
          >
            <X size={17} />
          </button>
        </div>
        {/* Body — rolável, isolado do resto da página */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', padding: '4px 18px calc(20px + env(safe-area-inset-bottom))', WebkitOverflowScrolling: 'touch' }}>
          {children}
        </div>
        {/* Footer — fora da área rolável, sempre visível */}
        {footer && (
          <div style={{ flexShrink: 0, padding: '10px 18px calc(18px + env(safe-area-inset-bottom))', borderTop: '2px solid var(--color-paper-3)' }}>
            {footer}
          </div>
        )}
      </div>
    </>
  )
}
