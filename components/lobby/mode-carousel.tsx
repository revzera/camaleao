'use client'

import useEmblaCarousel from 'embla-carousel-react'
import type { ModeMeta } from '@/lib/game/modes/meta'

const MODE_VISUALS: Record<string, { bg: string; icon: string; tilt: number }> = {
  'word-hint':   { bg: 'var(--color-marigold)', icon: '🔤', tilt: -6 },
  'hidden-name': { bg: 'var(--color-indigo)',   icon: '🎭', tilt:  5 },
}

const FALLBACK_VISUAL = { bg: 'var(--color-tomato)', icon: '🎲', tilt: -4 }

function ModeIllustration({ mode }: { mode: ModeMeta }) {
  const v = MODE_VISUALS[mode.id] ?? FALLBACK_VISUAL

  return (
    <div
      style={{
        height: 110,
        background: v.bg,
        borderBottom: '2.5px solid var(--color-ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative ring */}
      <div
        style={{
          position: 'absolute',
          width: 120,
          height: 120,
          borderRadius: '50%',
          border: '2.5px solid rgba(33,27,20,0.12)',
          top: -20,
          right: -20,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 80,
          height: 80,
          borderRadius: '50%',
          border: '2.5px solid rgba(33,27,20,0.08)',
          bottom: -10,
          left: 10,
        }}
      />
      <span
        style={{
          fontSize: 52,
          lineHeight: 1,
          display: 'block',
          transform: `rotate(${v.tilt}deg)`,
          filter: 'drop-shadow(2px 3px 0 rgba(33,27,20,0.2))',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {v.icon}
      </span>
    </div>
  )
}

interface ModeCarouselProps {
  modes: ModeMeta[]
  selectedId: string
  onSelect: (mode: ModeMeta) => void
}

export function ModeCarousel({ modes, selectedId, onSelect }: ModeCarouselProps) {
  const [emblaRef] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  })

  return (
    <div>
      <div
        ref={emblaRef}
        style={{ overflow: 'hidden', marginLeft: -4, marginRight: -4 }}
      >
        <div style={{ display: 'flex', gap: 12, paddingLeft: 4, paddingRight: 20 }}>
          {modes.map((mode, i) => {
            const selected = mode.id === selectedId
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onSelect(mode)}
                style={{
                  flex: '0 0 240px',
                  background: 'var(--color-paper)',
                  border: `2.5px solid var(--color-ink)`,
                  borderRadius: 'var(--radius-card)',
                  boxShadow: selected
                    ? '0 0 0 3px var(--color-marigold), 4px 4px 0 var(--color-ink)'
                    : '4px 4px 0 var(--color-ink)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  padding: 0,
                  overflow: 'hidden',
                  transform: selected ? 'translate(-1px,-1px)' : 'none',
                  transition: 'box-shadow 0.15s, transform 0.15s',
                }}
              >
                <ModeIllustration mode={mode} />
                <div style={{ padding: '12px 14px 14px' }}>
                  <p
                    style={{
                      margin: '0 0 2px',
                      fontFamily: 'var(--font-display)',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'var(--color-ink-soft)',
                    }}
                  >
                    Modo {i + 1}
                  </p>
                  <p
                    style={{
                      margin: '0 0 6px',
                      fontFamily: 'var(--font-display)',
                      fontSize: 18,
                      fontWeight: 800,
                      letterSpacing: '-0.02em',
                      color: 'var(--color-ink)',
                      lineHeight: 1.1,
                    }}
                  >
                    {mode.name}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: 'var(--color-ink-soft)',
                      lineHeight: 1.35,
                    }}
                  >
                    {mode.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
      {/* Dots indicator */}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 12 }}>
        {modes.map((mode) => (
          <div
            key={mode.id}
            style={{
              width: mode.id === selectedId ? 18 : 6,
              height: 6,
              borderRadius: 3,
              background: mode.id === selectedId ? 'var(--color-ink)' : 'var(--color-paper-3)',
              border: '1.5px solid var(--color-ink)',
              transition: 'width 0.2s',
            }}
          />
        ))}
      </div>
    </div>
  )
}
