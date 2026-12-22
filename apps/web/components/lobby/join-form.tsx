'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FaceButton, FacePicker } from './face-picker'
import { useMyFace } from '@/lib/hooks/use-my-face'
import { CamaleaoBackground } from '@/components/ui/background'
import { postAction } from '@/lib/hooks/use-game-action'
import { useBackgroundVariant } from '@/lib/hooks/use-background-variant'

function firstFreeColor(takenColors: string[]): string {
  return PLAYER_COLORS.find((c) => !takenColors.includes(c)) ?? PLAYER_COLORS[0]
}

export function JoinForm({ roomCode, takenColors = [] }: { roomCode: string; takenColors?: string[] }) {
  const router = useRouter()
  const [nick, setNick] = useState('')
  const [color, setColor] = useState(() => firstFreeColor(takenColors))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [face, setFace] = useMyFace()
  const [facesOpen, setFacesOpen] = useState(false)
  const [bgVariant] = useBackgroundVariant()
  const someColorIsFree = PLAYER_COLORS.some((c) => !takenColors.includes(c))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nick.trim()) return
    setLoading(true)
    setError(null)

    const result = await postAction(`/api/rooms/${roomCode}/join`, { nick: nick.trim(), color, face })
    if (!result.ok) {
      setError(result.error)
      setLoading(false)
      return
    }

    router.refresh()
  }

  return (
    <main
      style={{
        position: 'relative',
        zIndex: 0,
        minHeight: '100dvh',
        background: 'var(--color-paper)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 20px',
      }}
    >
      <CamaleaoBackground variant={bgVariant} />
      <div style={{ width: '100%', maxWidth: 360, position: 'relative' }}>

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <Badge tone="gold">Sala {roomCode}</Badge>
          <h2
            style={{
              margin: '12px 0 0',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 38,
              letterSpacing: '-0.03em',
              color: 'var(--color-ink)',
              lineHeight: 1,
            }}
          >
            Quem é você?
          </h2>
        </div>

        {/* Avatar preview */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
          <FaceButton nick={nick} color={color} face={face} size={84} onClick={() => setFacesOpen(true)} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Input
            type="text"
            placeholder="Seu nome"
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            maxLength={32}
            align="center"
            autoFocus
          />

          {/* Color picker */}
          <div>
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <Badge tone="neutral">Escolha sua cor</Badge>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 14,
                justifyItems: 'center',
              }}
            >
              {PLAYER_COLORS.map((c) => {
                const on = color === c
                const taken = someColorIsFree && takenColors.includes(c)
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => !taken && setColor(c)}
                    disabled={taken}
                    aria-label={taken ? `${c} (ocupada)` : c}
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      cursor: taken ? 'not-allowed' : 'pointer',
                      background: c,
                      border: '2.5px solid var(--color-ink)',
                      opacity: taken ? 0.35 : 1,
                      position: 'relative',
                      boxShadow: on
                        ? '0 0 0 3px var(--color-paper), 0 0 0 5.5px var(--color-ink)'
                        : taken
                          ? 'none'
                          : '3px 3px 0 var(--color-shadow-ink)',
                      transform: on ? 'translate(-1px, -1px)' : 'none',
                      transition: 'transform 0.12s, box-shadow 0.12s',
                    }}
                  >
                    {taken && (
                      <span
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                          lineHeight: 1,
                        }}
                      >
                        ✕
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {error && (
            <p style={{ fontSize: 13, color: 'var(--color-tomato)', fontWeight: 600, margin: 0 }}>
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="accent"
            size="lg"
            fullWidth
            disabled={loading || !nick.trim()}
          >
            {loading ? 'Entrando...' : 'Entrar na sala'}
          </Button>
        </form>
      </div>
      <FacePicker open={facesOpen} onClose={() => setFacesOpen(false)} color={color} value={face} onChange={setFace} />
    </main>
  )
}
