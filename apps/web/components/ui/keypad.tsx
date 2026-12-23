import { Delete } from 'lucide-react'

interface KeypadProps {
  value: string
  onChange: (value: string) => void
  unit?: string
  maxLength?: number
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del']

export function Keypad({ value, onChange, unit, maxLength = 6 }: KeypadProps) {
  function press(key: string) {
    if (key === 'del') {
      onChange(value.slice(0, -1))
      return
    }
    if (value.length >= maxLength) return
    if (key === '0' && value === '') return
    // Só uma vírgula, e nunca como primeiro caractere (evita "," ou ",,3").
    if (key === ',' && (value === '' || value.includes(','))) return
    onChange(value + key)
  }

  return (
    <div className="keypad">
      <div className="keypad-card" aria-live="polite">
        <strong className={value ? undefined : 'is-empty'}>{value || '—'}</strong>
        {unit && <span>{unit}</span>}
      </div>
      <div className="keypad-keys">
        {KEYS.map((k) => (
          <button key={k} type="button" onClick={() => press(k)} aria-label={k === 'del' ? 'apagar' : k === ',' ? 'vírgula' : k}>
            {k === 'del' ? <Delete size={24} /> : k}
          </button>
        ))}
      </div>
    </div>
  )
}
