'use client'

import { Pencil } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Sheet } from '@/components/ui/sheet'
import { PLAYER_FACES, faceName, faceUrl } from '@/lib/game/content/player-faces'

export function FacePicker({ open, onClose, color, value, onChange }: {
  open: boolean
  onClose: () => void
  color: string
  value: string | null
  onChange: (face: string) => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Escolha seu personagem">
      {/* As imagens só entram quando a gaveta abre: um arquivo por personagem. */}
      {open && (
        <div className="face-grid">
          {PLAYER_FACES.map((face) => (
            <button key={face} type="button" aria-pressed={face === value} onClick={() => { onChange(face); onClose() }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG pequeno e estático */}
              <img src={faceUrl(face)} alt="" style={{ background: color }} />
              {faceName(face)}
            </button>
          ))}
        </div>
      )}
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
      aria-label="Trocar personagem"
      style={{ position: 'relative', flexShrink: 0, padding: 0, background: 'none', border: 'none', cursor: 'pointer', lineHeight: 0 }}
    >
      <Avatar nick={nick || '?'} color={color} face={face} size={size} tilt={-4} />
      <span style={{ position: 'absolute', right: -7, bottom: -5, width: 25, height: 25, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--color-marigold)', border: 'var(--edge)', color: '#141414' }}>
        <Pencil size={12} strokeWidth={3} />
      </span>
    </button>
  )
}
