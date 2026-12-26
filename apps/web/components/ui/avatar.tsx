'use client'

import { useCallback, useState } from 'react'
import { defaultFace, faceUrl, isLooseHead } from '@/lib/game/content/player-faces'
import { useChosenFace } from './player-faces'
import { textOn } from './text-on'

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
  /** Sempre com o fundo na cor da pessoa. Pra rosto que aparece sem o nome. */
  disc?: boolean
  /** Rosto da galeria. Sem isto, vale o que a pessoa escolheu na sala. */
  face?: string
}

export function Avatar({
  nick,
  color,
  size = 40,
  tilt = 0,
  connected,
  ring = false,
  shadow = true,
  disc = false,
  face,
}: AvatarProps) {
  const chosen = useChosenFace(nick, color)
  const faceId = face ?? chosen ?? defaultFace(nick)
  const src = size >= FACE_MIN_SIZE ? faceUrl(faceId) : null
  // Até o arquivo chegar (ou se não chegar), aparece a inicial.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    // No HTML vindo do servidor a imagem pode carregar antes do React assumir.
    if (img?.complete && img.naturalWidth > 0) setLoadedSrc(img.getAttribute('src'))
  }, [])
  const showFace = src !== null && loadedSrc === src
  const initial = nick[0]?.toUpperCase() ?? '?'
  // Cabeça inteira aparece solta na mesa; busto precisa do círculo na cor da pessoa.
  const loose = showFace && !disc && isLooseHead(faceId)
  const fontSize = Math.round(size * 0.42)

  return (
    <div style={{ position: 'relative', display: 'inline-block', flexShrink: 0 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: loose ? 'transparent' : color,
          boxShadow: ring ? '0 0 0 3px #fff' : undefined,
          filter: loose && shadow ? 'drop-shadow(0 3px 4px rgb(0 0 0 / 0.25))' : undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: tilt ? `rotate(${tilt}deg)` : undefined,
          flexShrink: 0,
          overflow: loose ? 'visible' : 'hidden',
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
            border: '2px solid var(--table)',
          }}
        />
      )}
    </div>
  )
}
