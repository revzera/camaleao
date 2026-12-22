'use client'

import { useCallback, useState } from 'react'
import { defaultFace, faceUrl } from '@/lib/game/content/player-faces'
import { useChosenFace } from './player-faces'

/** Abaixo disso o rosto vira borrão: fica a inicial. */
const FACE_MIN_SIZE = 28

interface AvatarProps {
  nick: string
  color: string
  size?: number
  tilt?: number
  connected?: boolean
  ring?: boolean
  shadow?: boolean
  /** Rosto da galeria. Sem isto, vale o que a pessoa escolheu na sala. */
  face?: string
}

/** Letra escura sobre cor clara e clara sobre cor escura. Cor que não é hex
 *  (variável CSS) fica com a letra clara. */
function textOn(color: string): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1]
  if (!hex) return '#F6EDDC'
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#211B14' : '#F6EDDC'
}

export function Avatar({
  nick,
  color,
  size = 40,
  tilt = 0,
  connected,
  ring = false,
  shadow = true,
  face,
}: AvatarProps) {
  const chosen = useChosenFace(nick, color)
  const src = size >= FACE_MIN_SIZE ? faceUrl(face ?? chosen ?? defaultFace(nick)) : null
  // Até o arquivo chegar (ou se não chegar), aparece a inicial.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    // No HTML vindo do servidor a imagem pode carregar antes do React assumir.
    if (img?.complete && img.naturalWidth > 0) setLoadedSrc(img.getAttribute('src'))
  }, [])
  const showFace = src !== null && loadedSrc === src
  const initial = nick[0]?.toUpperCase() ?? '?'
  const radius = Math.round(size * 0.32)
  const baseBorder = size >= 64 ? 3.5 : 2.5
  const borderWidth = ring ? baseBorder + 1 : baseBorder
  const fontSize = Math.round(size * 0.42)

  return (
    <div style={{ position: 'relative', display: 'inline-block', flexShrink: 0 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background: color,
          border: `${borderWidth}px solid var(--color-ink)`,
          boxShadow: shadow ? 'var(--shadow-hard-sm)' : undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: tilt ? `rotate(${tilt}deg)` : undefined,
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        {src && (
          // eslint-disable-next-line @next/next/no-img-element -- SVG pequeno e estático
          <img
            key={src}
            ref={checkLoaded}
            src={src}
            alt=""
            draggable={false}
            onLoad={() => setLoadedSrc(src)}
            style={{ position: showFace ? 'static' : 'absolute', opacity: showFace ? 1 : 0, width: '100%', height: '100%', display: 'block' }}
          />
        )}
        {!showFace && (
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize,
            color: textOn(color),
            lineHeight: 1,
            userSelect: 'none',
          }}
        >
          {initial}
        </span>
        )}
      </div>
      {connected !== undefined && (
        <span
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            width: Math.round(size * 0.28),
            height: Math.round(size * 0.28),
            borderRadius: '50%',
            background: connected ? 'var(--color-teal)' : 'var(--color-ink-faint)',
            border: '2px solid var(--color-paper)',
          }}
        />
      )}
    </div>
  )
}
