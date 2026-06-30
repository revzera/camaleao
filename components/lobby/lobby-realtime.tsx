'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Play, LogOut, Settings2, ChevronDown } from 'lucide-react'
import { Drawer } from 'vaul'
import { useAblyEvent, useAblyPresenceSync } from '@/lib/realtime/client'
import { PlayerCard } from './player-card'
import { ModeCarousel } from './mode-carousel'
import { modesMeta, type ModeMeta } from '@/lib/game/modes/meta'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { WinRuleId } from '@/lib/game/types'

interface Player {
  id: string
  nick: string
  color: string
  isHost: boolean
  connected: boolean
}

interface LobbyRealtimeProps {
  roomCode: string
  initialPlayers: Player[]
  currentPlayerId: string
  currentNick: string
  isHost: boolean
}

const WIN_RULES: { value: WinRuleId; label: string; desc: string }[] = [
  { value: 'IMPOSTOR_VOTED_LOSES',           label: 'Pegou, perdeu',   desc: 'Mais votado perde.' },
  { value: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS', label: 'Última chance',  desc: 'Pego mas pode adivinhar a palavra.' },
  { value: 'IMPOSTOR_NOT_VOTED_WINS',         label: 'Passou batido',  desc: 'Se não for votado, vence.' },
  { value: 'TIE_NO_ELIMINATION',              label: 'Empate',         desc: 'Empate não elimina ninguém.' },
]

function Chip({ children, on, onClick }: { children: React.ReactNode; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: 13.5,
        cursor: 'pointer',
        padding: '8px 14px',
        borderRadius: 11,
        border: '2.5px solid var(--color-ink)',
        background: on ? 'var(--color-ink)' : 'var(--color-paper)',
        color: on ? 'var(--color-paper)' : 'var(--color-ink)',
        boxShadow: on ? 'none' : '2px 2px 0 var(--color-ink)',
        transform: on ? 'translate(2px, 2px)' : 'none',
        transition: 'all 0.12s cubic-bezier(0.2,0,0.1,1)',
      }}
    >
      {children}
    </button>
  )
}

function Stepper({
  value, min, max, onChange, suffix,
}: { value: number; min: number; max: number; onChange: (n: number) => void; suffix: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        style={{
          width: 40, height: 40,
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
          border: '2.5px solid var(--color-ink)',
          borderRadius: 'var(--radius-btn)',
          background: 'var(--color-paper)',
          boxShadow: value > min ? '2px 2px 0 var(--color-ink)' : 'none',
          cursor: value > min ? 'pointer' : 'not-allowed',
          opacity: value > min ? 1 : 0.4,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.1s',
          color: 'var(--color-ink)',
        }}
      >−</button>
      <span style={{
        fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26,
        color: 'var(--color-ink)', minWidth: 28, textAlign: 'center',
      }}>
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        style={{
          width: 40, height: 40,
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
          border: '2.5px solid var(--color-ink)',
          borderRadius: 'var(--radius-btn)',
          background: 'var(--color-paper)',
          boxShadow: value < max ? '2px 2px 0 var(--color-ink)' : 'none',
          cursor: value < max ? 'pointer' : 'not-allowed',
          opacity: value < max ? 1 : 0.4,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.1s',
          color: 'var(--color-ink)',
        }}
      >+</button>
      <span style={{ fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 600 }}>
        {suffix}
      </span>
    </div>
  )
}

export function LobbyRealtime({
  roomCode,
  initialPlayers,
  currentPlayerId,
  currentNick,
  isHost,
}: LobbyRealtimeProps) {
  const router = useRouter()
  const [players, setPlayers] = useState(initialPlayers)
  const [selectedMode, setSelectedMode] = useState<ModeMeta>(modesMeta[0])
  const [contentSource, setContentSource] = useState<'library' | 'hostCustom'>('library')
  const [winRule, setWinRule] = useState<WinRuleId>('IMPOSTOR_VOTED_LOSES')
  const [category, setCategory] = useState('')
  const [impostorCount, setImpostorCount] = useState(modesMeta[0].defaultImpostors)
  const [rounds, setRounds] = useState(3)
  const [customTerm1, setCustomTerm1] = useState('')
  const [customTerm2, setCustomTerm2] = useState('')
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const refetch = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}`)
      if (!res.ok) return
      const data = await res.json()
      setPlayers(data.players)
    } catch { /* ignora */ }
  }, [roomCode])

  useAblyPresenceSync(`room:${roomCode}`, roomCode, currentPlayerId, currentNick, false, refetch)
  useAblyEvent(`room:${roomCode}`, 'player:joined', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:left', refetch)
  useAblyEvent(`room:${roomCode}`, 'player:kicked', (msg) => {
    if (msg.data?.playerId === currentPlayerId) router.push('/')
    else refetch()
  })
  useAblyEvent(`room:${roomCode}`, 'game:started', () => {
    router.refresh()
    setTimeout(() => router.refresh(), 700)
    setTimeout(() => router.refresh(), 2000)
  })

  async function handleKick(targetPlayerId: string) {
    await fetch(`/api/rooms/${roomCode}/kick`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetPlayerId }),
    })
    refetch()
  }

  async function handleLeave() {
    await fetch(`/api/rooms/${roomCode}/leave`, { method: 'POST' })
    router.push('/')
  }

  function handleSelectMode(mode: ModeMeta) {
    setSelectedMode(mode)
    setCustomTerm1('')
    setCustomTerm2('')
    setContentSource('library')
    setCategory('')
    setImpostorCount(mode.defaultImpostors)
    setRounds(3)
    const firstSupported = WIN_RULES.find((r) => mode.supportedWinRules.includes(r.value))
    if (firstSupported) setWinRule(firstSupported.value)
  }

  const customFieldsValid = contentSource === 'library' || (customTerm1.trim() && customTerm2.trim())
  const canStart = players.length >= selectedMode.minPlayers && customFieldsValid
  const maxImpostors = Math.max(1, Math.floor((players.length - 1) / 2))
  const hasCluePhase = selectedMode.phases.includes('Dicas')

  async function handleStart() {
    setStarting(true)
    setStartError(null)
    const modeFields: Record<string, string | number> = {}
    if (contentSource === 'hostCustom') {
      modeFields[selectedMode.hostCustomFields[0].key] = customTerm1.trim()
      modeFields[selectedMode.hostCustomFields[1].key] = customTerm2.trim()
    }
    if (contentSource === 'library' && category) {
      modeFields.category = category
    }
    try {
      const res = await fetch(`/api/rooms/${roomCode}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modeId: selectedMode.id, winRule, contentSource, impostorCount, rounds, ...modeFields }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSheetOpen(false)
      router.refresh()
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Erro ao iniciar')
      setStarting(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

      {/* Roster */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <Badge tone="gold">{players.length} na sala</Badge>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: 'var(--color-ink-soft)' }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--color-teal)', border: '1.5px solid var(--color-ink)', display: 'inline-block' }} />
            ao vivo
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {players.map((p, i) => (
            <PlayerCard
              key={p.id}
              player={p}
              isMe={p.id === currentPlayerId}
              tilt={i % 2 ? 1 : -1}
              onKick={isHost && !p.isHost && p.id !== currentPlayerId ? () => handleKick(p.id) : undefined}
            />
          ))}
        </div>
      </div>

      {isHost ? (
        <>
          {/* Mode carousel */}
          <div>
            <div style={{ marginBottom: 12 }}>
              <Badge tone="neutral">Modo de jogo</Badge>
            </div>
            <ModeCarousel
              modes={modesMeta}
              selectedId={selectedMode.id}
              onSelect={handleSelectMode}
            />
          </div>

          {/* Open config sheet */}
          <Drawer.Root open={sheetOpen} onOpenChange={setSheetOpen}>
            <Drawer.Trigger asChild>
              <Button variant="primary" size="lg" fullWidth>
                <Settings2 size={18} /> Configurar e jogar
              </Button>
            </Drawer.Trigger>

            <Drawer.Portal>
              <Drawer.Overlay
                style={{
                  position: 'fixed', inset: 0,
                  background: 'rgba(33,27,20,0.45)',
                  zIndex: 40,
                }}
              />
              <Drawer.Content
                style={{
                  position: 'fixed',
                  bottom: 0, left: 0, right: 0,
                  zIndex: 50,
                  background: 'var(--color-paper)',
                  borderTop: '2.5px solid var(--color-ink)',
                  borderRadius: '20px 20px 0 0',
                  boxShadow: '0 -4px 0 var(--color-ink)',
                  maxHeight: '90dvh',
                  display: 'flex',
                  flexDirection: 'column',
                  outline: 'none',
                }}
              >
                {/* Drag handle */}
                <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
                  <div style={{
                    width: 40, height: 5,
                    borderRadius: 3,
                    background: 'var(--color-ink)',
                    opacity: 0.25,
                  }} />
                </div>

                {/* Sheet header */}
                <div style={{ padding: '8px 20px 16px', borderBottom: '2px solid var(--color-paper-2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <p style={{
                        fontFamily: 'var(--font-display)', fontSize: 11, fontWeight: 700,
                        letterSpacing: '0.08em', textTransform: 'uppercase',
                        color: 'var(--color-ink-soft)', margin: 0,
                      }}>
                        Configurações
                      </p>
                      <p style={{
                        fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800,
                        letterSpacing: '-0.02em', color: 'var(--color-ink)',
                        margin: '2px 0 0',
                      }}>
                        {selectedMode.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSheetOpen(false)}
                      aria-label="Fechar"
                      style={{
                        background: 'none', border: '2.5px solid var(--color-ink)',
                        borderRadius: 10, width: 34, height: 34, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'var(--color-ink)',
                      }}
                    >
                      <ChevronDown size={18} />
                    </button>
                  </div>
                </div>

                {/* Scrollable config body */}
                <div style={{ overflowY: 'auto', flex: 1, padding: '20px 20px 8px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                    {/* Content source */}
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
                        Conteúdo
                      </p>
                      <div style={{ display: 'flex', gap: 9 }}>
                        <Chip on={contentSource === 'library'} onClick={() => setContentSource('library')}>
                          Biblioteca
                        </Chip>
                        <Chip on={contentSource === 'hostCustom'} onClick={() => setContentSource('hostCustom')}>
                          Host digita
                        </Chip>
                      </div>
                    </div>

                    {/* Category picker */}
                    {contentSource === 'library' && selectedMode.categories && (
                      <div>
                        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
                          Categoria
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                          {selectedMode.categories.map((c) => (
                            <Chip key={c.value} on={category === c.value} onClick={() => setCategory(c.value)}>
                              {c.label}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Custom fields */}
                    {contentSource === 'hostCustom' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div>
                          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)', margin: '0 0 6px' }}>
                            {selectedMode.hostCustomFields[0].label}
                          </p>
                          <Input
                            value={customTerm1}
                            onChange={(e) => setCustomTerm1(e.target.value)}
                            placeholder={selectedMode.hostCustomFields[0].placeholder}
                            maxLength={80}
                          />
                        </div>
                        <div>
                          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)', margin: '0 0 6px' }}>
                            {selectedMode.hostCustomFields[1].label}
                          </p>
                          <Input
                            value={customTerm2}
                            onChange={(e) => setCustomTerm2(e.target.value)}
                            placeholder={selectedMode.hostCustomFields[1].placeholder}
                            maxLength={80}
                          />
                        </div>
                      </div>
                    )}

                    {/* Rounds stepper */}
                    {hasCluePhase && (
                      <div>
                        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
                          Rodadas de dicas
                        </p>
                        <Stepper
                          value={rounds}
                          min={1}
                          max={5}
                          onChange={setRounds}
                          suffix={`rodada${rounds !== 1 ? 's' : ''} por jogador`}
                        />
                      </div>
                    )}

                    {/* Impostor count stepper */}
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
                        Impostores
                      </p>
                      <Stepper
                        value={impostorCount}
                        min={1}
                        max={maxImpostors}
                        onChange={setImpostorCount}
                        suffix={`de ${players.length} jogadores`}
                      />
                    </div>

                    {/* Win rule */}
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--color-ink-soft)', margin: '0 0 10px' }}>
                        Regra de vitória
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {WIN_RULES.filter((r) => selectedMode.supportedWinRules.includes(r.value)).map((r) => (
                          <button
                            key={r.value}
                            type="button"
                            onClick={() => setWinRule(r.value)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 12,
                              padding: '11px 14px',
                              border: '2.5px solid var(--color-ink)',
                              borderRadius: 12,
                              background: winRule === r.value ? 'var(--color-ink)' : 'var(--color-paper)',
                              boxShadow: winRule === r.value ? 'none' : '3px 3px 0 var(--color-ink)',
                              transform: winRule === r.value ? 'translate(2px,2px)' : 'none',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.12s',
                            }}
                          >
                            <div style={{
                              width: 18, height: 18, borderRadius: '50%',
                              border: '2.5px solid',
                              borderColor: winRule === r.value ? 'var(--color-paper)' : 'var(--color-ink)',
                              background: winRule === r.value ? 'var(--color-marigold)' : 'transparent',
                              flexShrink: 0,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              {winRule === r.value && <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-ink)' }} />}
                            </div>
                            <div>
                              <p style={{
                                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14,
                                color: winRule === r.value ? 'var(--color-paper)' : 'var(--color-ink)',
                                margin: 0,
                              }}>
                                {r.label}
                              </p>
                              <p style={{
                                fontSize: 12, fontWeight: 500, margin: '1px 0 0',
                                color: winRule === r.value ? 'rgba(246,237,220,0.75)' : 'var(--color-ink-soft)',
                              }}>
                                {r.desc}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom action area */}
                <div style={{ padding: '12px 20px 24px', borderTop: '2px solid var(--color-paper-2)' }}>
                  {startError && (
                    <p style={{ fontSize: 13, color: 'var(--color-tomato)', fontWeight: 600, margin: '0 0 10px' }}>
                      {startError}
                    </p>
                  )}
                  <Button
                    variant="accent"
                    size="lg"
                    fullWidth
                    onClick={handleStart}
                    disabled={starting || !canStart}
                  >
                    {starting
                      ? 'Iniciando...'
                      : players.length < selectedMode.minPlayers
                      ? `Aguardando jogadores (mín. ${selectedMode.minPlayers})`
                      : 'Começar o jogo'}
                    {!starting && canStart && <Play size={19} />}
                  </Button>
                </div>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>
        </>
      ) : (
        <Card variant="sunken" padding={16} style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink-soft)', margin: 0 }}>
            Aguardando o host iniciar a partida...
          </p>
        </Card>
      )}

      {/* Sair da sala — disponível para todos */}
      <Button variant="ghost" size="sm" fullWidth onClick={handleLeave}>
        <LogOut size={15} /> Sair da sala
      </Button>
    </div>
  )
}
