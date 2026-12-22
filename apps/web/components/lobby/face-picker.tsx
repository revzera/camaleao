'use client'

import { Pencil } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Sheet } from '@/components/ui/sheet'
import { FACE_GROUPS, faceUrl } from '@/lib/game/content/player-faces'

export function FacePicker({ open, onClose, color, value, onChange }: {
  open: boolean
  onClose: () => void
  color: string
  value: string | null
  onChange: (face: string) => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Escolha seu rosto">
      {/* As imagens só entram quando a gaveta abre: são 48 arquivos. */}
      {open && FACE_GROUPS.map((group, g) => (
        <section key={group.name} style={{ marginBottom: 22 }}>
          <h3 className="cml-label">{group.name}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {group.faces.map((face, i) => {
              const on = face === value
              return (
                <button
                  key={face}
                  type="button"
                  aria-label={`${group.name} ${i + 1}`}
                  aria-pressed={on}
                  onClick={() => { onChange(face); onClose() }}
                  style={{
                    aspectRatio: '1', padding: 0, overflow: 'hidden', cursor: 'pointer',
                    background: color, border: '2.5px solid var(--color-ink)', borderRadius: '32%',
                    boxShadow: on
                      ? '0 0 0 3px var(--color-paper), 0 0 0 6px var(--color-ink)'
                      : '3px 3px 0 var(--color-shadow-ink)',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG pequeno e estático */}
                  <img src={faceUrl(face)} alt="" loading={g > 1 ? 'lazy' : undefined} style={{ width: '100%', height: '100%', display: 'block' }} />
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </Sheet>
  )
}

/** O próprio rosto, com um lápis: tocar abre a galeria. */
export function FaceButton({ nick, color, face, size, onClick }: {
  nick: string
  color: string
  face: string
  size: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Trocar rosto"
      style={{ position: 'relative', flexShrink: 0, padding: 0, background: 'none', border: 'none', cursor: 'pointer', lineHeight: 0 }}
    >
      <Avatar nick={nick || '?'} color={color} face={face} size={size} tilt={-4} />
      <span style={{ position: 'absolute', right: -7, bottom: -5, width: 25, height: 25, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--color-marigold)', border: '2.5px solid var(--color-ink)', color: '#211B14' }}>
        <Pencil size={12} strokeWidth={3} />
      </span>
    </button>
  )
}
