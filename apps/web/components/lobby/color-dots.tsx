import { Check, X } from 'lucide-react'
import { textOn } from '@/components/ui/text-on'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'

/** Cor do nome da pessoa na mesa. */
export function ColorDots({ value, taken = [], onChange }: {
  value: string
  taken?: string[]
  onChange: (color: string) => void
}) {
  return (
    <div className="dots">
      {PLAYER_COLORS.map((c) => {
        const busy = taken.includes(c)
        return (
          <button
            key={c}
            type="button"
            disabled={busy}
            aria-label={busy ? `${c} (ocupada)` : c}
            aria-pressed={value === c}
            onClick={() => onChange(c)}
          >
            <span style={{ background: c, color: textOn(c) }}>
              {busy ? <X size={16} strokeWidth={3} /> : value === c ? <Check size={18} strokeWidth={3.5} /> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
