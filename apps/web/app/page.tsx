'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin, Wifi } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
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
    <main
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '32px 24px',
        position: 'relative',
        overflowX: 'hidden',
        background: 'var(--color-paper)',
      }}
    >
      {/* Decorative sticker avatars */}
      <div style={{ position: 'absolute', top: 40, left: 26, pointerEvents: 'none' }}>
        <Avatar nick="A" face="micah-09" color="#F4B53F" size={50} tilt={-12} />
      </div>
      <div style={{ position: 'absolute', top: 96, right: 28, pointerEvents: 'none' }}>
        <Avatar nick="Z" face="adv-04" color="#1E8F76" size={44} tilt={10} />
      </div>
      <div style={{ position: 'absolute', bottom: 70, right: 34, pointerEvents: 'none' }}>
        <Avatar nick="?" color="#3A47A6" size={40} tilt={-8} />
      </div>
      <div style={{ position: 'absolute', bottom: 120, left: 20, pointerEvents: 'none' }}>
        <Avatar nick="M" color="#C0418A" size={36} tilt={6} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 360, width: '100%', margin: '0 auto' }}>
        {/* Tab switcher */}
        <div
          style={{
            display: 'flex',
            gap: 0,
            marginBottom: 20,
            border: '2.5px solid var(--color-ink)',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '3px 3px 0 var(--color-shadow-ink)',
          }}
        >
          {(['create', 'join'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setTab(t); setError(null) }}
              aria-pressed={tab === t}
              className={tab === t ? 'on-accent' : undefined}
              style={{
                flex: 1,
                padding: '13px 0',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 16,
                cursor: 'pointer',
                border: 'none',
                borderRight: t === 'create' ? '2px solid var(--color-ink)' : 'none',
                background: tab === t ? 'var(--color-selected-fill)' : 'var(--color-paper)',
                color: 'var(--color-ink)',
                transition: 'background 0.12s, color 0.12s',
              }}
            >
              {t === 'create' ? 'Criar sala' : 'Entrar com código'}
            </button>
          ))}
        </div>

        {/* Hero */}
        <div style={{ marginBottom: 18 }}>
          <Badge tone="impostor">Jogos de festa</Badge>
          <h1
            style={{
              margin: '14px 0 0',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 'clamp(48px, 14vw, 68px)',
              lineHeight: 0.92,
              letterSpacing: '-0.04em',
              color: 'var(--color-ink)',
            }}
          >
            Camale<span style={{ color: 'var(--color-tomato)' }}>ã</span>o
          </h1>
          <p
            style={{
              margin: '10px 0 0',
              fontSize: 16,
              lineHeight: 1.42,
              color: 'var(--color-ink-soft)',
              fontWeight: 500,
              maxWidth: 300,
            }}
          >
            Junta a galera e escolhe o jogo: impostor, blefe, times... sempre tem um segredo rolando.
          </p>
        </div>

        {tab === 'create' ? (
          <>
            {/* Form criar */}
            <form
              onSubmit={handleCreate}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <FaceButton nick={nick} color={color} face={face} size={56} onClick={() => setFacesOpen(true)} />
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

              {/* Color picker */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 12,
                  justifyItems: 'center',
                }}
              >
                {PLAYER_COLORS.map((c) => {
                  const on = color === c
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      aria-label={c}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 13,
                        cursor: 'pointer',
                        background: c,
                        border: '2.5px solid var(--color-ink)',
                        boxShadow: on
                          ? '0 0 0 3px var(--color-paper), 0 0 0 5.5px var(--color-ink)'
                          : '3px 3px 0 var(--color-shadow-ink)',
                        transform: on ? 'translate(-1px, -1px)' : 'none',
                        transition: 'transform 0.12s, box-shadow 0.12s',
                      }}
                    />
                  )
                })}
              </div>

              {/* Sessão: presencial vs online — decide se os cards secretos
                  vêm abertos e se há animações de reveal (dá pra trocar depois no lobby) */}
              <div style={{ display: 'flex', gap: 9 }}>
                {([['local', 'Presencial', MapPin], ['online', 'Online', Wifi]] as const).map(([m, label, Icon]) => {
                  const on = sessionMode === m
                  return (
                    <button
                      key={m}
                      type="button"
                        onClick={() => setSessionMode(m)}
                      aria-pressed={on}
                      className={on ? 'on-accent' : undefined}
                      style={{
                        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                        padding: '11px 8px', cursor: 'pointer',
                        background: on ? 'var(--color-marigold)' : 'var(--color-paper)',
                        border: '2.5px solid var(--color-ink)', borderRadius: 14,
                        boxShadow: on ? '3px 3px 0 var(--color-shadow-ink)' : '2px 2px 0 var(--color-shadow-ink)',
                        transform: on ? 'none' : 'translate(1px, 1px)',
                        transition: 'all 0.12s',
                      }}
                    >
                      <Icon size={18} color="var(--color-ink)" />
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink)' }}>
                        {label}
                      </span>
                    </button>
                  )
                })}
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
              style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, letterSpacing: '0.08em' }}
            />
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
              disabled={!joinCode.trim()}
            >
              Entrar na sala <ArrowRight size={20} />
            </Button>
          </form>
        )}
      </div>
      <FacePicker open={facesOpen} onClose={() => setFacesOpen(false)} color={color} value={face} onChange={setFace} />
    </main>
  )
}
