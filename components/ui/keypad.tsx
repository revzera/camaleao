import { Delete } from 'lucide-react'

interface KeypadProps {
  value: string
  onChange: (value: string) => void
  unit?: string
  maxLength?: number
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0']

export function Keypad({ value, onChange, unit, maxLength = 6 }: KeypadProps) {
  function press(key: string) {
    if (key === 'del') {
      onChange(value.slice(0, -1))
      return
    }
    if (value.length >= maxLength) return
    if (key === '0' && value === '') return
    onChange(value + key)
  }

  const keyStyle: React.CSSProperties = {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: 24,
    color: 'var(--color-ink)',
    background: 'var(--color-paper)',
    border: '2.5px solid var(--color-ink)',
    borderRadius: 14,
    boxShadow: 'var(--shadow-hard-sm)',
    height: 54,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    userSelect: 'none',
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10, minHeight: 74, marginBottom: 16 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 64,
            letterSpacing: '-0.04em',
            color: value ? 'var(--color-ink)' : 'var(--color-ink-faint)',
            lineHeight: 0.9,
          }}
        >
          {value || '—'}
        </span>
        {unit && (
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, color: 'var(--color-ink-soft)', paddingBottom: 8 }}>
            {unit}
          </span>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 9 }}>
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            style={{ ...keyStyle, ...(k === 'del' ? { background: 'var(--color-paper-2)' } : {}) }}
            aria-label={k === 'del' ? 'apagar' : k}
          >
            {k === 'del' ? <Delete size={22} /> : k}
          </button>
        ))}
        <span
          aria-hidden="true"
          style={{ ...keyStyle, background: 'var(--color-paper-2)', color: 'var(--color-ink-faint)', fontSize: 13, letterSpacing: '0.06em', cursor: 'default' }}
        />
      </div>
    </div>
  )
}
