import { CamaleaoBackground, type BackgroundVariant } from '@/components/ui/background'

const OPTIONS: { id: BackgroundVariant; name: string }[] = [
  { id: 'halftone-corners', name: 'Gibi' },
  { id: 'dot-grid', name: 'Pontilhado' },
]

export function BackgroundSwatchPicker({
  value,
  onChange,
}: {
  value: BackgroundVariant
  onChange: (variant: BackgroundVariant) => void
}) {
  return (
    <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
      {OPTIONS.map((opt) => {
        const on = value === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-label={opt.name}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            }}
          >
            <span
              style={{
                position: 'relative', overflow: 'hidden',
                width: 72, height: 72, borderRadius: 14,
                background: 'var(--color-paper)',
                border: '2.5px solid var(--color-ink)',
                boxShadow: on
                  ? '0 0 0 3px var(--color-paper), 0 0 0 5.5px var(--color-ink)'
                  : '3px 3px 0 var(--color-shadow-ink)',
                transform: on ? 'translate(-1px, -1px)' : 'none',
                transition: 'transform 0.12s, box-shadow 0.12s',
              }}
            >
              <CamaleaoBackground variant={opt.id} />
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--color-ink-soft)' }}>{opt.name}</span>
          </button>
        )
      })}
    </div>
  )
}
