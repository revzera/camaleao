'use client'

import { Check, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ModeMeta } from '@/lib/game/modes/meta'

interface ModeCarouselProps {
  modes: ModeMeta[]
  selectedId: string
  onSelect: (mode: ModeMeta) => void
  icons?: Record<string, LucideIcon>
}

export function ModeCarousel({ modes, selectedId, onSelect, icons }: ModeCarouselProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 12,
        overflowX: 'auto',
        margin: '0 -18px',
        padding: '2px 18px 8px',
        scrollSnapType: 'x mandatory',
        WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'none',
      }}
    >
      {modes.map((mode, i) => {
        const on = mode.id === selectedId
        const Icon = icons?.[mode.id]
        return (
          <button
            key={mode.id}
            type="button"
            onClick={() => onSelect(mode)}
            style={{
              flex: '0 0 auto',
              width: 208,
              scrollSnapAlign: 'start',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              background: on ? 'var(--color-marigold)' : 'var(--color-paper)',
              color: 'var(--color-ink)',
              border: '2.5px solid var(--color-ink)',
              borderRadius: 18,
              boxShadow: on ? '4px 4px 0 var(--color-ink)' : '2px 2px 0 var(--color-ink)',
              transform: on ? 'none' : 'translate(2px, 2px)',
              padding: 15,
              transition: 'all 0.14s',
            }}
          >
            {/* Icon row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span
                style={{
                  width: 42, height: 42, borderRadius: 12,
                  border: '2.5px solid var(--color-ink)',
                  background: on ? 'var(--color-paper)' : 'var(--color-paper-2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '2px 2px 0 var(--color-ink)',
                  flexShrink: 0,
                }}
              >
                {Icon && <Icon size={20} />}
              </span>
              <span
                style={{
                  width: 24, height: 24, borderRadius: 99,
                  border: '2.5px solid var(--color-ink)',
                  background: on ? 'var(--color-ink)' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {on && <Check size={13} color="var(--color-paper)" />}
              </span>
            </div>
            <Badge tone={on ? 'paper' : 'neutral'}>{`Modo ${i + 1}`}</Badge>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em', marginTop: 8, lineHeight: 1.05 }}>
              {mode.name}
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-ink-soft)', marginTop: 5, lineHeight: 1.35, fontWeight: 500 }}>
              {mode.description}
            </div>
          </button>
        )
      })}
    </div>
  )
}
