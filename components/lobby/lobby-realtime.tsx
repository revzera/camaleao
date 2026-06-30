'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Play, LogOut } from 'lucide-react'
import { useAblyEvent, useAblyPresenceSync } from '@/lib/realtime/client'
import { PlayerCard } from './player-card'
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

const WIN_RULES: { value: WinRuleId; label: string }[] = [
  { value: 'IMPOSTOR_VOTED_LOSES',           label: 'Pegou, perdeu' },
  { value: 'IMPOSTOR_VOTED_BUT_GUESSES_WINS', label: 'Última chance' },
  { value: 'IMPOSTOR_NOT_VOTED_WINS',         label: 'Passou batido' },
  { value: 'TIE_NO_ELIMINATION',              label: 'Empate' },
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

function ModeCard({ mode, on, tag, onClick }: { mode: ModeMeta; on: boolean; tag: string; onClick: () => void }) {
  return (
    <Card
      variant={on ? 'gold' : 'default'}
      shadow={on ? 'md' : 'sm'}
      padding={14}
      onClick={onClick}
      style={{
        transform: on ? 'none' : 'translate(2px, 2px)',
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'transform 0.12s cubic-bezier(0.2,0,0.1,1), box-shadow 0.12s cubic-bezier(0.2,0,0.1,1)',
      }}
    >
      <Badge tone={on ? 'paper' : 'neutral'}>{tag}</Badge>
      <p
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: 19,
          letterSpacing: '-0.02em',
          color: 'var(--color-ink)',
          margin: '8px 0 0',
        }}
      >
        {mode.name}
      </p>
      <p
        style={{
          fontSize: 13.5,
          color: 'var(--color-ink-soft)',
          margin: '3px 0 0',
          lineHeight: 1.35,
          fontWeight: 500,
        }}
      >
        {mode.description}
      </p>
    </Card>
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

  const customFieldsValid = contentSource === 'library' || (customTerm1.trim() && customTerm2.trim())
  const canStart = players.length >= selectedMode.minPlayers && customFieldsValid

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
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12.5,
              fontWeight: 600,
              color: 'var(--color-ink-soft)',
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: 'var(--color-teal)',
                border: '1.5px solid var(--color-ink)',
                display: 'inline-block',
              }}
            />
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
          {/* Mode cards */}
          <div>
            <div style={{ marginBottom: 12 }}>
              <Badge tone="neutral">Modo de jogo</Badge>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {modesMeta.map((mode, i) => (
                <ModeCard
                  key={mode.id}
                  mode={mode}
                  on={selectedMode.id === mode.id}
                  tag={`Modo ${i + 1}`}
                  onClick={() => {
                    setSelectedMode(mode)
                    setCustomTerm1('')
                    setCustomTerm2('')
                    setContentSource('library')
                    setCategory('')
                    setImpostorCount(mode.defaultImpostors)
                    setRounds(3)
                    // reset win rule to first supported by new mode
                    const firstSupported = WIN_RULES.find((r) => mode.supportedWinRules.includes(r.value))
                    if (firstSupported) setWinRule(firstSupported.value)
                  }}
                />
              ))}
            </div>
          </div>

          {/* Content source */}
          <div>
            <div style={{ marginBottom: 10 }}>
              <Badge tone="neutral">Conteúdo</Badge>
            </div>
            <div style={{ display: 'flex', gap: 9 }}>
              <Chip on={contentSource === 'library'} onClick={() => setContentSource('library')}>
                Biblioteca
              </Chip>
              <Chip on={contentSource === 'hostCustom'} onClick={() => setContentSource('hostCustom')}>
                Host digita
              </Chip>
            </div>
          </div>

          {/* Category picker (library + word-hint) */}
          {contentSource === 'library' && selectedMode.categories && (
            <div>
              <div style={{ marginBottom: 10 }}>
                <Badge tone="neutral">Categoria</Badge>
              </div>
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

          {/* Rounds stepper — só para modos com fase de dicas */}
          {selectedMode.phases.includes('Dicas') && (
            <div>
              <div style={{ marginBottom: 10 }}>
                <Badge tone="neutral">Rodadas de dicas</Badge>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <button
                  type="button"
                  onClick={() => setRounds((n) => Math.max(1, n - 1))}
                  disabled={rounds <= 1}
                  style={{
                    width: 40, height: 40,
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
                    border: '2.5px solid var(--color-ink)',
                    borderRadius: 'var(--radius-btn)',
                    background: 'var(--color-paper)',
                    boxShadow: rounds > 1 ? '2px 2px 0 var(--color-ink)' : 'none',
                    cursor: rounds > 1 ? 'pointer' : 'not-allowed',
                    opacity: rounds > 1 ? 1 : 0.4,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.1s',
                    color: 'var(--color-ink)',
                  }}
                >
                  −
                </button>
                <span style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26,
                  color: 'var(--color-ink)', minWidth: 28, textAlign: 'center',
                }}>
                  {rounds}
                </span>
                <button
                  type="button"
                  onClick={() => setRounds((n) => Math.min(5, n + 1))}
                  disabled={rounds >= 5}
                  style={{
                    width: 40, height: 40,
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
                    border: '2.5px solid var(--color-ink)',
                    borderRadius: 'var(--radius-btn)',
                    background: 'var(--color-paper)',
                    boxShadow: rounds < 5 ? '2px 2px 0 var(--color-ink)' : 'none',
                    cursor: rounds < 5 ? 'pointer' : 'not-allowed',
                    opacity: rounds < 5 ? 1 : 0.4,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.1s',
                    color: 'var(--color-ink)',
                  }}
                >
                  +
                </button>
                <span style={{ fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 600 }}>
                  rodada{rounds !== 1 ? 's' : ''} por jogador
                </span>
              </div>
            </div>
          )}

          {/* Impostor count stepper */}
          <div>
            <div style={{ marginBottom: 10 }}>
              <Badge tone="neutral">Impostores</Badge>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <button
                type="button"
                onClick={() => setImpostorCount((n) => Math.max(1, n - 1))}
                disabled={impostorCount <= 1}
                style={{
                  width: 40, height: 40,
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
                  border: '2.5px solid var(--color-ink)',
                  borderRadius: 'var(--radius-btn)',
                  background: 'var(--color-paper)',
                  boxShadow: impostorCount > 1 ? '2px 2px 0 var(--color-ink)' : 'none',
                  cursor: impostorCount > 1 ? 'pointer' : 'not-allowed',
                  opacity: impostorCount > 1 ? 1 : 0.4,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.1s',
                  color: 'var(--color-ink)',
                }}
              >
                −
              </button>
              <span style={{
                fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26,
                color: 'var(--color-ink)', minWidth: 28, textAlign: 'center',
              }}>
                {impostorCount}
              </span>
              <button
                type="button"
                onClick={() => setImpostorCount((n) => Math.min(Math.floor((players.length - 1) / 2), n + 1))}
                disabled={impostorCount >= Math.floor((players.length - 1) / 2)}
                style={{
                  width: 40, height: 40,
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
                  border: '2.5px solid var(--color-ink)',
                  borderRadius: 'var(--radius-btn)',
                  background: 'var(--color-paper)',
                  boxShadow: impostorCount < Math.floor((players.length - 1) / 2) ? '2px 2px 0 var(--color-ink)' : 'none',
                  cursor: impostorCount < Math.floor((players.length - 1) / 2) ? 'pointer' : 'not-allowed',
                  opacity: impostorCount < Math.floor((players.length - 1) / 2) ? 1 : 0.4,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.1s',
                  color: 'var(--color-ink)',
                }}
              >
                +
              </button>
              <span style={{ fontSize: 12.5, color: 'var(--color-ink-soft)', fontWeight: 600 }}>
                de {players.length} jogadores
              </span>
            </div>
          </div>

          {/* Win rule */}
          <div>
            <div style={{ marginBottom: 10 }}>
              <Badge tone="neutral">Regra de vitória</Badge>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
              {WIN_RULES.filter((r) => selectedMode.supportedWinRules.includes(r.value)).map((r) => (
                <Chip key={r.value} on={winRule === r.value} onClick={() => setWinRule(r.value)}>
                  {r.label}
                </Chip>
              ))}
            </div>
          </div>

          {startError && (
            <p style={{ fontSize: 13, color: 'var(--color-tomato)', fontWeight: 600, margin: 0 }}>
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
