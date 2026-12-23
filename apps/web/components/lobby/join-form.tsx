'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FaceButton, FacePicker } from './face-picker'
import { useMyFace } from '@/lib/hooks/use-my-face'
import { Table } from '@/components/ui/table'
import { ColorDots } from './color-dots'
import { postAction } from '@/lib/hooks/use-game-action'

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
    <Table as="main" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 20px' }}>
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
          <FaceButton nick={nick} color={color} face={face} size={132} onClick={() => setFacesOpen(true)} />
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

          <ColorDots value={color} taken={someColorIsFree ? takenColors : []} onChange={setColor} />

          {error && (
            <p style={{ fontSize: 15, color: 'var(--color-tomato)', fontWeight: 700, margin: 0 }}>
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
    </Table>
  )
}
