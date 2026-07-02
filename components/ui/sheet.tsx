'use client'

import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  maxHeight?: string
}

export function Sheet({ open, onClose, title, children, maxHeight = '72%' }: SheetProps) {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden={!open}
        style={{
          position: 'fixed', inset: 0, zIndex: 30,
          background: 'rgba(33,27,20,0.45)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.26s ease',
        }}
      />
      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 40,
          maxHeight,
          background: 'var(--color-paper)',
          borderTop: '3px solid var(--color-ink)',
          borderTopLeftRadius: 28, borderTopRightRadius: 28,
          display: 'flex', flexDirection: 'column',
          transform: open ? 'translateY(0)' : 'translateY(101%)',
          transition: 'transform 0.3s cubic-bezier(0.2,0,0.1,1)',
        }}
      >
        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 10, flexShrink: 0 }}>
          <div style={{ width: 44, height: 5, borderRadius: 99, background: 'var(--color-paper-3)', border: '1.5px solid var(--color-ink)' }} />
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
            style={{
              width: 36, height: 36, borderRadius: 11,
              border: '2.5px solid var(--color-ink)', background: 'var(--color-paper)',
              boxShadow: '2px 2px 0 var(--color-ink)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <X size={17} />
          </button>
        </div>
        {/* Body */}
        <div style={{ overflowY: 'auto', padding: '4px 18px 20px' }}>
          {children}
        </div>
      </div>
    </>
  )
}
