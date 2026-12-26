'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin, MonitorPlay, Wifi } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table } from '@/components/ui/table'
import { GameCard } from '@/components/table/game-card'
import { ColorDots } from '@/components/lobby/color-dots'
import { FaceButton, FacePicker } from '@/components/lobby/face-picker'
import { useMyFace } from '@/lib/hooks/use-my-face'
import { PLAYER_COLORS } from '@/lib/game/content/player-colors'

export default function LandingPage() {
  const router = useRouter()
  const [nick, setNick] = useState('')
  const [color, setColor] = useState(PLAYER_COLORS[0])
  const [face, setFace] = useMyFace()
  const [facesOpen, setFacesOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [joinCode, setJoinCode] = useState('')
  const [tab, setTab] = useState<'create' | 'join'>('create')
  const [sessionMode, setSessionMode] = useState<'local' | 'online'>('local')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!nick.trim()) return
    setLoading(true)
    setError(null)

    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nick: nick.trim(), color, face, sessionMode }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError((data as { error?: string }).error ?? 'Erro ao criar sala')
      setLoading(false)
      return
    }

    const { roomCode } = (await res.json()) as { roomCode: string }
    router.push(`/room/${roomCode}`)
  }

  return (
    <Table as="main" className="home">
      <div className="home-in">
        <div className="home-fan" aria-hidden>
          <GameCard art modeId="who-am-i" />
          <GameCard art modeId="amigo-da-onca" />
          <GameCard art modeId="word-hint" />
        </div>
        <h1 className="home-title">Camaleão</h1>
        <div className="segment">
          {(['create', 'join'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => { setTab(t); setError(null) }}>
              {t === 'create' ? 'Criar sala' : 'Entrar com código'}
            </button>
          ))}
        </div>

        {tab === 'create' ? (
          <>
            {/* Form criar */}
            <form
              onSubmit={handleCreate}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <FaceButton nick={nick} color={color} face={face} size={64} onClick={() => setFacesOpen(true)} />
                <Input
                  type="text"
                  placeholder="Seu nome"
                  value={nick}
                  onChange={(e) => setNick(e.target.value)}
                  maxLength={32}
                  style={{ flex: 1, minWidth: 0 }}
                  autoFocus
                />
              </div>

              <ColorDots value={color} onChange={setColor} />

              {/* Presencial ou online decide se os cards secretos vêm abertos (dá pra trocar no lobby) */}
              <div className="segment">
                {([['local', 'Presencial', MapPin], ['online', 'Online', Wifi]] as const).map(([m, label, Icon]) => (
                  <button key={m} type="button" aria-pressed={sessionMode === m} onClick={() => setSessionMode(m)}>
                    <Icon size={18} /> {label}
                  </button>
                ))}
              </div>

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
                {loading ? 'Criando sala...' : 'Criar sala'}
                {!loading && <ArrowRight size={20} />}
              </Button>
            </form>
          </>
        ) : (
          /* Form entrar via código */
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const code = joinCode.trim().toUpperCase()
              if (code.length < 4) { setError('Código inválido'); return }
              router.push(`/room/${code}`)
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}
          >
            <div style={{ textAlign: 'center', marginBottom: 4 }}>
              <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--color-ink-soft)', margin: 0, lineHeight: 1.4 }}>
                Digite o código que o host compartilhou e escolha seu nick na próxima tela.
              </p>
            </div>
            <Input
              type="text"
              placeholder="Ex: ABCD12"
              value={joinCode}
              onChange={(e) => { setJoinCode(e.target.value.toUpperCase()); setError(null) }}
              maxLength={8}
              align="center"
              autoFocus
              style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, }}
            />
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
              disabled={!joinCode.trim()}
            >
              Entrar na sala <ArrowRight size={20} />
            </Button>
          </form>
        )}
        {/* Recarrega a página de propósito: em TV fraca, começa limpo. */}
        <a className="home-tv" href="/tv"><MonitorPlay size={20} aria-hidden /> Usar como TV</a>
        <a className="home-credits" href="/creditos">Créditos das fotos</a>
      </div>
      <FacePicker open={facesOpen} onClose={() => setFacesOpen(false)} color={color} value={face} onChange={setFace} />
    </Table>
  )
}
